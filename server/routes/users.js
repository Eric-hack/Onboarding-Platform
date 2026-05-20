const express = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const db = require("../db");
const { requireAuth, requireRole } = require("../middleware");
const { sendWelcomeEmail, sendPasswordResetEmail } = require("../email");

// Helpers
const DEPARTMENTS = ["HR","IT","Accounts","Risk & Compliance","Credit","Investment","Marketing","Operations"];
const VALID_ROLES = ["employee","hradmin","sysadmin"];

function generateTempPassword() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#";
  let p = "";
  for (let i = 0; i < 10; i++) p += chars[Math.floor(Math.random() * chars.length)];
  return p;
}

// GET /api/users — list all users (hradmin + sysadmin)
router.get("/", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const users = db.prepare(`
    SELECT u.id, u.email, u.name, u.department, u.role, u.must_change_password, u.is_active, u.created_at,
      (SELECT COUNT(*) FROM activity_log WHERE user_id = u.id AND type = 'quiz_fail') as quiz_failures,
      (SELECT COUNT(*) FROM training_progress WHERE user_id = u.id AND status = 'passed') as modules_passed,
      (SELECT COUNT(*) FROM assigned_modules WHERE user_id = u.id) as extra_modules,
      (SELECT COUNT(*) FROM training_progress WHERE user_id = u.id AND section = 'policies' AND module_id = 'final_quiz' AND status = 'passed') as policies_done,
      (SELECT COUNT(*) FROM training_progress WHERE user_id = u.id AND section = 'dept_training' AND module_id = 'final_quiz' AND status = 'passed') as dept_done
    FROM users u WHERE u.role = 'employee' ORDER BY u.name
  `).all();
  res.json(users.map(u => ({
    ...u,
    must_change_password: !!u.must_change_password,
    is_active: !!u.is_active,
    policies_done: !!u.policies_done,
    dept_done: !!u.dept_done
  })));
});

// GET /api/users/:id — get single user details
router.get("/:id", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const user = db.prepare("SELECT id, email, name, department, role, must_change_password, is_active, created_at FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ ...user, must_change_password: !!user.must_change_password, is_active: !!user.is_active });
});

// POST /api/users — create new user (sysadmin only)
router.post("/", requireAuth, requireRole("sysadmin"), async (req, res) => {
  const { email, name, department, role = "employee" } = req.body;
  if (!email || !name || !department) return res.status(400).json({ error: "email, name and department are required" });
  if (!DEPARTMENTS.includes(department)) return res.status(400).json({ error: "Invalid department" });
  if (!VALID_ROLES.includes(role)) return res.status(400).json({ error: "Invalid role" });
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase())) {
    return res.status(409).json({ error: "A user with this email already exists" });
  }

  const tempPassword = generateTempPassword();
  const hash = bcrypt.hashSync(tempPassword, 10);
  const id = uuidv4();

  db.prepare(`
    INSERT INTO users (id, email, password_hash, name, department, role, must_change_password, created_by)
    VALUES (?,?,?,?,?,?,1,?)
  `).run(id, email.toLowerCase(), hash, name, department, role, req.user.id);

  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "user_created", `Created account for ${name} (${email})`
  );

  // Send welcome email
  const emailResult = await sendWelcomeEmail({ to: email, name, tempPassword, dept: department });

  res.status(201).json({
    id, email, name, department, role,
    must_change_password: true,
    temp_password: tempPassword,      // returned once so admin can share manually if email fails
    email_sent: emailResult.success,
    message: `Account created. ${emailResult.success ? "Welcome email sent." : "Email could not be sent — share the temporary password manually."}`
  });
});

// PATCH /api/users/:id — update user info (hradmin + sysadmin)
router.patch("/:id", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { name, department, role, is_active } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  if (role && req.user.role !== "sysadmin") return res.status(403).json({ error: "Only System Admins can change roles" });

  const updates = {
    name: name ?? user.name,
    department: department ?? user.department,
    role: role ?? user.role,
    is_active: is_active !== undefined ? (is_active ? 1 : 0) : user.is_active
  };

  db.prepare("UPDATE users SET name=?, department=?, role=?, is_active=? WHERE id=?").run(
    updates.name, updates.department, updates.role, updates.is_active, req.params.id
  );
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "user_updated", `Updated user ${user.name}: ${JSON.stringify({ name, department, role, is_active })}`
  );
  res.json({ message: "User updated successfully" });
});

// POST /api/users/:id/reset-password (sysadmin only)
router.post("/:id/reset-password", requireAuth, requireRole("sysadmin"), async (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  const tempPassword = generateTempPassword();
  const hash = bcrypt.hashSync(tempPassword, 10);

  db.prepare("UPDATE users SET password_hash=?, must_change_password=1 WHERE id=?").run(hash, req.params.id);
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "password_reset", `Admin reset password for ${user.name}`
  );

  const emailResult = await sendPasswordResetEmail({ to: user.email, name: user.name, tempPassword });

  res.json({
    temp_password: tempPassword,
    email_sent: emailResult.success,
    message: `Password reset. User will be required to set a new password on next login. ${emailResult.success ? "Notification email sent." : "Email failed — share the temporary password manually."}`
  });
});

// GET /api/users/:id/activity — training activity log
router.get("/:id/activity", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const logs = db.prepare("SELECT * FROM activity_log WHERE user_id = ? ORDER BY created_at DESC LIMIT 100").all(req.params.id);
  res.json(logs);
});

// GET /api/users/:id/progress — training progress detail
router.get("/:id/progress", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const progress = db.prepare("SELECT * FROM training_progress WHERE user_id = ? ORDER BY updated_at DESC").all(req.params.id);
  const assigned = db.prepare(`
    SELECT am.*, u.name as assigned_by_name
    FROM assigned_modules am JOIN users u ON am.assigned_by = u.id
    WHERE am.user_id = ?
  `).all(req.params.id);
  res.json({ progress, assigned_modules: assigned });
});

module.exports = router;