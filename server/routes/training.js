const express = require("express");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const db = require("../db");
const { requireAuth, requireRole } = require("../middleware");
const { sendCertificateEmail } = require("../email");

// POST /api/training/progress — save module attempt result
router.post("/progress", requireAuth, (req, res) => {
  const { section, module_id, status, score, total_questions, wrong_questions } = req.body;
  if (!section || !module_id || !status) return res.status(400).json({ error: "section, module_id and status are required" });

  const existing = db.prepare("SELECT * FROM training_progress WHERE user_id=? AND section=? AND module_id=?").get(req.user.id, section, module_id);

  const wrongJson = wrong_questions ? JSON.stringify(wrong_questions) : null;

  if (existing) {
    const newAttempts = existing.attempts + 1;
    db.prepare(`
      UPDATE training_progress SET status=?, attempts=?, score=?, total_questions=?, wrong_questions=?,
      completed_at=CASE WHEN ? = 'passed' THEN datetime('now') ELSE completed_at END,
      updated_at=datetime('now') WHERE user_id=? AND section=? AND module_id=?
    `).run(status, newAttempts, score ?? existing.score, total_questions ?? existing.total_questions, wrongJson, status, req.user.id, section, module_id);
  } else {
    db.prepare(`
      INSERT INTO training_progress (id, user_id, section, module_id, status, attempts, score, total_questions, wrong_questions, completed_at)
      VALUES (?,?,?,?,?,1,?,?,?,CASE WHEN ? = 'passed' THEN datetime('now') ELSE NULL END)
    `).run(uuidv4(), req.user.id, section, module_id, status, score ?? null, total_questions ?? null, wrongJson, status);
  }

  // Log to activity
  const detail = status === "passed"
    ? `Passed: ${module_id} — Score: ${score}/${total_questions}`
    : `Failed: ${module_id} — Wrong: ${wrong_questions?.map(q => q.question).join("; ") || "see details"}`;
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail, metadata) VALUES (?,?,?,?,?)").run(
    uuidv4(), req.user.id, status === "passed" ? "module_pass" : "quiz_fail", detail, wrongJson
  );

  res.json({ message: "Progress saved" });
});

// GET /api/training/my-progress — get current user's own progress
router.get("/my-progress", requireAuth, (req, res) => {
  const progress = db.prepare("SELECT * FROM training_progress WHERE user_id = ?").all(req.user.id);
  const assigned = db.prepare("SELECT module_id FROM assigned_modules WHERE user_id = ?").all(req.user.id).map(r => r.module_id);
  res.json({ progress, assigned_modules: assigned });
});

// POST /api/training/assign — assign a module to a user (hradmin + sysadmin)
router.post("/assign", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { user_id, module_id } = req.body;
  if (!user_id || !module_id) return res.status(400).json({ error: "user_id and module_id are required" });

  const existing = db.prepare("SELECT id FROM assigned_modules WHERE user_id=? AND module_id=?").get(user_id, module_id);
  if (existing) return res.status(409).json({ error: "Module already assigned to this user" });

  db.prepare("INSERT INTO assigned_modules (id, user_id, module_id, assigned_by) VALUES (?,?,?,?)").run(
    uuidv4(), user_id, module_id, req.user.id
  );

  const target = db.prepare("SELECT name FROM users WHERE id=?").get(user_id);
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "module_assigned", `Assigned module '${module_id}' to ${target?.name || user_id}`
  );

  res.json({ message: "Module assigned successfully" });
});

// DELETE /api/training/assign — remove a module assignment
router.delete("/assign", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { user_id, module_id } = req.body;
  db.prepare("DELETE FROM assigned_modules WHERE user_id=? AND module_id=?").run(user_id, module_id);
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "module_unassigned", `Removed module '${module_id}' from user ${user_id}`
  );
  res.json({ message: "Module assignment removed" });
});

// POST /api/training/certificate — send certificate email
router.post("/certificate", requireAuth, async (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id=?").get(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  const issueDate = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const result = await sendCertificateEmail({ to: user.email, name: user.name, dept: user.department, issueDate });
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "certificate_sent", `Certificate emailed to ${user.email}`
  );
  res.json({ success: result.success, message: result.success ? "Certificate sent!" : result.error });
});

// POST /api/training/assign-department — assign a module to ALL employees in a department
router.post("/assign-department", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { department, module_id } = req.body;
  if (!department || !module_id) return res.status(400).json({ error: "department and module_id are required" });

  const employees = db.prepare(
    "SELECT id, name FROM users WHERE role='employee' AND is_active=1 AND department=?"
  ).all(department);

  if (employees.length === 0) return res.status(404).json({ error: "No active employees found in this department" });

  let assigned = 0, skipped = 0;
  const insertStmt = db.prepare(
    "INSERT OR IGNORE INTO assigned_modules (id, user_id, module_id, assigned_by) VALUES (?,?,?,?)"
  );

  const assignMany = db.transaction(() => {
    for (const emp of employees) {
      const result = insertStmt.run(uuidv4(), emp.id, module_id, req.user.id);
      if (result.changes > 0) assigned++;
      else skipped++;
    }
  });
  assignMany();

  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "bulk_assign",
    `Bulk assigned module '${module_id}' to ${assigned} employee(s) in ${department} (${skipped} already had it)`
  );

  res.json({
    message: `Module assigned to ${assigned} employee${assigned !== 1 ? "s" : ""} in ${department}.${skipped > 0 ? ` ${skipped} already had this module.` : ""}`,
    assigned, skipped, total: employees.length
  });
});

module.exports = router;