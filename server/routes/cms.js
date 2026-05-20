const express = require("express");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const db = require("../db");
const { requireAuth, requireRole } = require("../middleware");

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const DEPARTMENTS = ["All","HR","IT","Accounts","Risk & Compliance","Credit","Investment","Marketing","Operations"];

function parseCourse(row) {
  if (!row) return null;
  return { ...row, is_active: !!row.is_active, is_extra: !!row.is_extra };
}

function getCourseWithQuestions(courseId) {
  const course = parseCourse(db.prepare("SELECT * FROM cms_courses WHERE id=?").get(courseId));
  if (!course) return null;
  const questions = db.prepare("SELECT * FROM cms_questions WHERE course_id=? ORDER BY sort_order,created_at").all(courseId)
    .map(q => ({ ...q, options: JSON.parse(q.options) }));
  return { ...course, questions };
}

// ─── COURSE CRUD ──────────────────────────────────────────────────────────────

// GET /api/cms/courses — list all courses (admin)
router.get("/courses", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { department, category, active } = req.query;
  let q = "SELECT c.*, (SELECT COUNT(*) FROM cms_questions WHERE course_id=c.id) as question_count FROM cms_courses c WHERE 1=1";
  const params = [];
  if (department) { q += " AND c.department=?"; params.push(department); }
  if (category) { q += " AND c.category=?"; params.push(category); }
  if (active !== undefined) { q += " AND c.is_active=?"; params.push(active==="true"?1:0); }
  q += " ORDER BY c.department, c.sort_order, c.title";
  res.json(db.prepare(q).all(...params).map(parseCourse));
});

// GET /api/cms/courses/my — courses available to current user (employee)
router.get("/courses/my", requireAuth, (req, res) => {
  const userId = req.user.id;
  const dept = req.user.department;

  // Dept-linked courses (for this dept or All)
  const deptCourseIds = db.prepare(
    "SELECT course_id FROM cms_dept_courses WHERE department=? OR department='All'"
  ).all(dept).map(r => r.course_id);

  // Individually assigned courses
  const assignedIds = db.prepare(
    "SELECT course_id FROM cms_assigned_courses WHERE user_id=?"
  ).all(userId).map(r => r.course_id);

  const allIds = [...new Set([...deptCourseIds, ...assignedIds])];
  if (allIds.length === 0) return res.json([]);

  const placeholders = allIds.map(()=>"?").join(",");
  const courses = db.prepare(
    `SELECT c.*, (SELECT COUNT(*) FROM cms_questions WHERE course_id=c.id) as question_count
     FROM cms_courses c WHERE c.id IN (${placeholders}) AND c.is_active=1 ORDER BY c.sort_order,c.title`
  ).all(...allIds).map(parseCourse);

  // Attach time tracking for each
  const withProgress = courses.map(c => {
    const tt = db.prepare("SELECT * FROM course_time_tracking WHERE user_id=? AND course_id=?").get(userId, c.id);
    const prog = db.prepare("SELECT * FROM training_progress WHERE user_id=? AND section='cms' AND module_id=?").get(userId, c.id);
    return {
      ...c,
      time_spent_seconds: tt?.seconds_spent || 0,
      video_progress_pct: tt?.video_progress_pct || 0,
      video_completed: !!tt?.video_completed,
      mini_quiz_passed: !!prog && prog.status === "passed",
      started_at: tt?.started_at || null,
      completed_at: prog?.completed_at || null,
    };
  });

  res.json(withProgress);
});

// GET /api/cms/courses/:id — get single course with questions
router.get("/courses/:id", requireAuth, (req, res) => {
  const course = getCourseWithQuestions(req.params.id);
  if (!course) return res.status(404).json({ error: "Course not found" });
  // Employees can only see active courses assigned to them
  if (req.user.role === "employee" && !course.is_active) {
    return res.status(403).json({ error: "Access denied" });
  }
  res.json(course);
});

// POST /api/cms/courses — create course (hradmin+sysadmin)
router.post("/courses", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const {
    title, description, department = "All", category = "General",
    content_type = "text", content, video_url, video_type = "youtube",
    min_watch_percent = 90, estimated_duration_mins = 20,
    is_extra = false, sort_order = 0
  } = req.body;

  if (!title) return res.status(400).json({ error: "Title is required" });
  if (content_type === "video" && !video_url) return res.status(400).json({ error: "video_url is required for video courses" });
  if (content_type === "text" && !content) return res.status(400).json({ error: "content is required for text courses" });

  const id = uuidv4();
  db.prepare(`
    INSERT INTO cms_courses (id,title,description,department,category,content_type,content,video_url,video_type,min_watch_percent,estimated_duration_mins,is_extra,sort_order,created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(id, title, description||null, department, category, content_type, content||null, video_url||null, video_type, min_watch_percent, estimated_duration_mins, is_extra?1:0, sort_order||0, req.user.id);

  db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "course_created", `Created course: "${title}" (${department}, ${content_type})`
  );

  res.status(201).json({ id, message: "Course created successfully" });
});

// PATCH /api/cms/courses/:id — update course
router.patch("/courses/:id", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const course = db.prepare("SELECT * FROM cms_courses WHERE id=?").get(req.params.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  // Only allow known safe column names — never interpolate user-supplied keys
  const ALLOWED = ["title","description","department","category","content_type","content",
    "video_url","video_type","min_watch_percent","estimated_duration_mins","is_active","is_extra","sort_order"];

  const setClauses = [];
  const values = [];

  for (const field of ALLOWED) {
    if (req.body[field] === undefined) continue;
    let val = req.body[field];
    // Convert booleans to integers for SQLite
    if (typeof val === "boolean") val = val ? 1 : 0;
    setClauses.push(`${field}=?`);
    values.push(val);
  }

  if (setClauses.length === 0) return res.status(400).json({ error: "No valid fields to update" });

  // Always update updated_at using SQLite's datetime function
  setClauses.push("updated_at=datetime('now')");
  values.push(req.params.id);

  db.prepare(`UPDATE cms_courses SET ${setClauses.join(",")} WHERE id=?`).run(...values);

  db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "course_updated", `Updated course: "${course.title}"`
  );
  res.json({ message: "Course updated" });
});

// DELETE /api/cms/courses/:id
router.delete("/courses/:id", requireAuth, requireRole("sysadmin"), (req, res) => {
  const course = db.prepare("SELECT * FROM cms_courses WHERE id=?").get(req.params.id);
  if (!course) return res.status(404).json({ error: "Course not found" });
  db.prepare("DELETE FROM cms_courses WHERE id=?").run(req.params.id);
  db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "course_deleted", `Deleted course: "${course.title}"`
  );
  res.json({ message: "Course deleted" });
});

// ─── QUESTION CRUD ────────────────────────────────────────────────────────────

// POST /api/cms/courses/:id/questions — add question
router.post("/courses/:id/questions", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const course = db.prepare("SELECT id FROM cms_courses WHERE id=?").get(req.params.id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  const { question, options, correct_index, question_type = "mcq", sort_order = 0 } = req.body;
  if (!question) return res.status(400).json({ error: "question is required" });
  if (!options || options.length < 2) return res.status(400).json({ error: "At least 2 options required" });
  if (correct_index === undefined || correct_index < 0 || correct_index >= options.length) {
    return res.status(400).json({ error: "correct_index must be a valid option index" });
  }

  const id = uuidv4();
  db.prepare("INSERT INTO cms_questions (id,course_id,question,question_type,options,correct_index,sort_order) VALUES (?,?,?,?,?,?,?)")
    .run(id, req.params.id, question, question_type, JSON.stringify(options), correct_index, sort_order);

  res.status(201).json({ id, message: "Question added" });
});

// PATCH /api/cms/courses/:courseId/questions/:qId — update question
router.patch("/courses/:courseId/questions/:qId", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const q = db.prepare("SELECT * FROM cms_questions WHERE id=? AND course_id=?").get(req.params.qId, req.params.courseId);
  if (!q) return res.status(404).json({ error: "Question not found" });

  const { question, options, correct_index, sort_order } = req.body;
  db.prepare("UPDATE cms_questions SET question=?,options=?,correct_index=?,sort_order=? WHERE id=?").run(
    question ?? q.question,
    options ? JSON.stringify(options) : q.options,
    correct_index ?? q.correct_index,
    sort_order ?? q.sort_order,
    req.params.qId
  );
  res.json({ message: "Question updated" });
});

// DELETE /api/cms/courses/:courseId/questions/:qId
router.delete("/courses/:courseId/questions/:qId", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  db.prepare("DELETE FROM cms_questions WHERE id=? AND course_id=?").run(req.params.qId, req.params.courseId);
  res.json({ message: "Question deleted" });
});

// ─── COURSE ASSIGNMENT ────────────────────────────────────────────────────────

// POST /api/cms/assign/user — assign to a single user
router.post("/assign/user", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { user_id, course_id } = req.body;
  if (!user_id || !course_id) return res.status(400).json({ error: "user_id and course_id required" });
  try {
    db.prepare("INSERT INTO cms_assigned_courses (id,user_id,course_id,assigned_by) VALUES (?,?,?,?)")
      .run(uuidv4(), user_id, course_id, req.user.id);
    const course = db.prepare("SELECT title FROM cms_courses WHERE id=?").get(course_id);
    const user = db.prepare("SELECT name FROM users WHERE id=?").get(user_id);
    db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
      uuidv4(), req.user.id, "cms_course_assigned", `Assigned "${course?.title}" to ${user?.name}`
    );
    res.json({ message: "Course assigned" });
  } catch (e) {
    if (e.message.includes("UNIQUE")) return res.status(409).json({ error: "Already assigned" });
    throw e;
  }
});

// POST /api/cms/assign/department — assign to whole department
router.post("/assign/department", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { department, course_id } = req.body;
  if (!department || !course_id) return res.status(400).json({ error: "department and course_id required" });
  try {
    db.prepare("INSERT OR IGNORE INTO cms_dept_courses (id,course_id,department,assigned_by) VALUES (?,?,?,?)")
      .run(uuidv4(), course_id, department, req.user.id);
    const course = db.prepare("SELECT title FROM cms_courses WHERE id=?").get(course_id);
    const count = db.prepare("SELECT COUNT(*) as c FROM users WHERE department=? AND role='employee' AND is_active=1").get(department).c;
    db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
      uuidv4(), req.user.id, "cms_bulk_assigned", `Assigned "${course?.title}" to all of ${department} (${count} employees)`
    );
    res.json({ message: `Course assigned to ${department}`, employee_count: count });
  } catch (e) {
    if (e.message.includes("UNIQUE")) return res.status(409).json({ error: "Already assigned to this department" });
    throw e;
  }
});

// DELETE /api/cms/assign/user — remove user assignment
router.delete("/assign/user", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { user_id, course_id } = req.body;
  db.prepare("DELETE FROM cms_assigned_courses WHERE user_id=? AND course_id=?").run(user_id, course_id);
  res.json({ message: "Assignment removed" });
});

// DELETE /api/cms/assign/department — remove dept assignment
router.delete("/assign/department", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { department, course_id } = req.body;
  db.prepare("DELETE FROM cms_dept_courses WHERE department=? AND course_id=?").run(department, course_id);
  res.json({ message: "Department assignment removed" });
});

// ─── TIME TRACKING ────────────────────────────────────────────────────────────

// POST /api/cms/time — upsert time spent on a course
router.post("/time", requireAuth, (req, res) => {
  const { course_id, seconds_spent, video_progress_pct, video_completed } = req.body;
  if (!course_id) return res.status(400).json({ error: "course_id required" });

  const existing = db.prepare("SELECT * FROM course_time_tracking WHERE user_id=? AND course_id=?").get(req.user.id, course_id);

  if (existing) {
    db.prepare(`UPDATE course_time_tracking SET
      seconds_spent=MAX(seconds_spent,?),
      video_progress_pct=MAX(COALESCE(video_progress_pct,0),COALESCE(?,0)),
      video_completed=MAX(COALESCE(video_completed,0),?),
      last_active_at=datetime('now'),
      completed_at=CASE WHEN ? >= 100 OR ? = 1 THEN COALESCE(completed_at,datetime('now')) ELSE completed_at END
      WHERE user_id=? AND course_id=?`
    ).run(
      seconds_spent ?? existing.seconds_spent,
      video_progress_pct ?? 0,
      video_completed ? 1 : 0,
      video_progress_pct ?? 0, video_completed ? 1 : 0,
      req.user.id, course_id
    );
  } else {
    db.prepare(`INSERT INTO course_time_tracking (id,user_id,course_id,section,seconds_spent,video_progress_pct,video_completed)
      VALUES (?,?,?,?,?,?,?)`
    ).run(uuidv4(), req.user.id, course_id, "cms", seconds_spent||0, video_progress_pct||0, video_completed?1:0);
  }

  res.json({ message: "Time tracked" });
});

// ─── ADMIN ANALYTICS ─────────────────────────────────────────────────────────

// GET /api/cms/analytics — course completion stats for all users
router.get("/analytics", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const courses = db.prepare("SELECT * FROM cms_courses WHERE is_active=1").all().map(parseCourse);

  const analytics = courses.map(course => {
    // Who has it assigned
    const deptUsers = db.prepare(`
      SELECT DISTINCT u.id FROM users u
      JOIN cms_dept_courses dc ON dc.department=u.department OR dc.department='All'
      WHERE dc.course_id=? AND u.role='employee' AND u.is_active=1
    `).all(course.id).map(r=>r.id);
    const assignedUsers = db.prepare("SELECT user_id FROM cms_assigned_courses WHERE course_id=?").all(course.id).map(r=>r.user_id);
    const allUserIds = [...new Set([...deptUsers, ...assignedUsers])];

    const stats = allUserIds.map(uid => {
      const tt = db.prepare("SELECT * FROM course_time_tracking WHERE user_id=? AND course_id=?").get(uid, course.id);
      const prog = db.prepare("SELECT * FROM training_progress WHERE user_id=? AND section='cms' AND module_id=?").get(uid, course.id);
      const user = db.prepare("SELECT name, email, department FROM users WHERE id=?").get(uid);
      return {
        user_id: uid,
        name: user?.name, email: user?.email, department: user?.department,
        seconds_spent: tt?.seconds_spent || 0,
        time_display: formatTime(tt?.seconds_spent || 0),
        estimated_secs: (course.estimated_duration_mins || 20) * 60,
        video_progress_pct: tt?.video_progress_pct || 0,
        video_completed: !!tt?.video_completed,
        quiz_passed: !!prog && prog.status === "passed",
        completed_at: prog?.completed_at || null,
        on_time: tt ? (tt.seconds_spent >= (course.estimated_duration_mins * 60 * 0.8)) : false,
      };
    });

    const completed = stats.filter(s => s.quiz_passed).length;
    const avgSecs = stats.length ? Math.round(stats.reduce((a,s)=>a+s.seconds_spent,0)/stats.length) : 0;

    return {
      course_id: course.id, title: course.title, department: course.department,
      category: course.category, content_type: course.content_type,
      estimated_duration_mins: course.estimated_duration_mins,
      total_assigned: allUserIds.length,
      completed, completion_rate: allUserIds.length ? Math.round((completed/allUserIds.length)*100) : 0,
      avg_time_spent: formatTime(avgSecs),
      user_stats: stats
    };
  });

  res.json(analytics);
});

// GET /api/cms/analytics/user/:id — single user time + completion across all courses
router.get("/analytics/user/:id", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const records = db.prepare(`
    SELECT tt.*, c.title, c.estimated_duration_mins, c.category, c.content_type,
      tp.status as quiz_status, tp.completed_at
    FROM course_time_tracking tt
    JOIN cms_courses c ON tt.course_id = c.id
    LEFT JOIN training_progress tp ON tp.user_id=tt.user_id AND tp.section='cms' AND tp.module_id=tt.course_id
    WHERE tt.user_id=?
    ORDER BY tt.last_active_at DESC
  `).all(req.params.id);

  const totalSecs = records.reduce((a,r)=>a+r.seconds_spent,0);
  res.json({
    records: records.map(r => ({
      ...r,
      time_display: formatTime(r.seconds_spent),
      estimated_secs: r.estimated_duration_mins * 60,
      on_time: r.seconds_spent >= (r.estimated_duration_mins * 60 * 0.8),
      quiz_passed: r.quiz_status === "passed"
    })),
    total_time: formatTime(totalSecs),
    total_seconds: totalSecs
  });
});

function formatTime(secs) {
  if (!secs) return "0m";
  const h = Math.floor(secs/3600);
  const m = Math.floor((secs%3600)/60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

module.exports = router;