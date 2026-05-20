const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const db = new Database(path.join(__dirname, "onboardiq.db"));

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ─── SCHEMA ───────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    department TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('employee','hradmin','sysadmin')),
    must_change_password INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    created_by TEXT
  );

  CREATE TABLE IF NOT EXISTS training_progress (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    section TEXT NOT NULL,
    module_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('passed','failed','in_progress')),
    attempts INTEGER NOT NULL DEFAULT 1,
    score INTEGER,
    total_questions INTEGER,
    wrong_questions TEXT,
    completed_at TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, section, module_id)
  );

  CREATE TABLE IF NOT EXISTS assigned_modules (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL,
    assigned_by TEXT NOT NULL REFERENCES users(id),
    assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, module_id)
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    detail TEXT NOT NULL,
    metadata TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// ─── SEED DEFAULT USERS ───────────────────────────────────────────────────────
const seedUsers = () => {
  const existing = db.prepare("SELECT COUNT(*) as count FROM users").get();
  if (existing.count > 0) return;

  console.log("Seeding initial users...");
  const insert = db.prepare(`
    INSERT INTO users (id, email, password_hash, name, department, role, must_change_password, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const defaults = [
    { email: "sysadmin@teachersfund.com", pass: "SysAdmin@2024", name: "System Administrator", dept: "IT", role: "sysadmin" },
    { email: "hradmin@teachersfund.com", pass: "HRAdmin@2024", name: "HR Administrator", dept: "HR", role: "hradmin" },
    { email: "sarah.mensah@teachersfund.com", pass: "Staff@2024", name: "Sarah Mensah", dept: "HR", role: "employee" },
    { email: "kofi.asante@teachersfund.com", pass: "Staff@2024", name: "Kofi Asante", dept: "IT", role: "employee" },
    { email: "abena.osei@teachersfund.com", pass: "Staff@2024", name: "Abena Osei", dept: "Risk & Compliance", role: "employee" },
    { email: "kweku.boateng@teachersfund.com", pass: "Staff@2024", name: "Kweku Boateng", dept: "Credit", role: "employee" },
    { email: "ama.adjei@teachersfund.com", pass: "Staff@2024", name: "Ama Adjei", dept: "Investment", role: "employee" },
    { email: "erickobbyhackman2002@gmail.com", pass: "Staff@2024", name: "Ama Adjei", dept: "Investment", role: "employee" }
  ];

  for (const u of defaults) {
    const hash = bcrypt.hashSync(u.pass, 10);
    insert.run(uuidv4(), u.email, hash, u.name, u.dept, u.role, 0, "system");
  }
  console.log(`Seeded ${defaults.length} users.`);
};

seedUsers();

// ─── CMS COURSE TABLES ────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS cms_courses (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    department TEXT NOT NULL DEFAULT 'All',
    category TEXT NOT NULL DEFAULT 'General',
    content_type TEXT NOT NULL DEFAULT 'text' CHECK(content_type IN ('text','video')),
    content TEXT,
    video_url TEXT,
    video_type TEXT DEFAULT 'youtube' CHECK(video_type IN ('youtube','vimeo','mp4')),
    min_watch_percent INTEGER DEFAULT 90,
    estimated_duration_mins INTEGER NOT NULL DEFAULT 20,
    is_active INTEGER NOT NULL DEFAULT 1,
    is_extra INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS cms_questions (
    id TEXT PRIMARY KEY,
    course_id TEXT NOT NULL REFERENCES cms_courses(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    question_type TEXT NOT NULL DEFAULT 'mcq' CHECK(question_type IN ('mcq','truefalse')),
    options TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS cms_assigned_courses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id TEXT NOT NULL REFERENCES cms_courses(id) ON DELETE CASCADE,
    assigned_by TEXT NOT NULL REFERENCES users(id),
    assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, course_id)
  );

  CREATE TABLE IF NOT EXISTS cms_dept_courses (
    id TEXT PRIMARY KEY,
    course_id TEXT NOT NULL REFERENCES cms_courses(id) ON DELETE CASCADE,
    department TEXT NOT NULL,
    assigned_by TEXT NOT NULL REFERENCES users(id),
    assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(course_id, department)
  );

  CREATE TABLE IF NOT EXISTS course_time_tracking (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id TEXT NOT NULL,
    section TEXT NOT NULL DEFAULT 'cms',
    seconds_spent INTEGER NOT NULL DEFAULT 0,
    video_progress_pct INTEGER DEFAULT 0,
    video_completed INTEGER DEFAULT 0,
    started_at TEXT DEFAULT (datetime('now')),
    last_active_at TEXT DEFAULT (datetime('now')),
    completed_at TEXT,
    UNIQUE(user_id, course_id)
  );
`);

module.exports = db;