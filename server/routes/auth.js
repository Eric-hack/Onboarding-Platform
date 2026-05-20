const express = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const db = require("../db");
const { signToken, requireAuth } = require("../middleware");

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = db.prepare("SELECT * FROM users WHERE email = ? AND is_active = 1").get(email.toLowerCase().trim());
  if (!user) return res.status(401).json({ error: "Invalid email or password" });

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: "Invalid email or password" });

  // Log login
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), user.id, "login", `Logged in`
  );

  const token = signToken(user);
  res.json({
    token,
    user: {
      id: user.id, email: user.email, name: user.name,
      department: user.department, role: user.role,
      must_change_password: !!user.must_change_password
    }
  });
});

// POST /api/auth/change-password  (used after login if must_change_password = true)
router.post("/change-password", requireAuth, (req, res) => {
  const { new_password } = req.body;
  if (!new_password || new_password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }
  const hash = bcrypt.hashSync(new_password, 10);
  db.prepare("UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?").run(hash, req.user.id);

  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "password_change", "User changed their password"
  );

  // Return a fresh token with must_change_password = false
  const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  res.json({ token: signToken(updated), message: "Password updated successfully" });
});

// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => {
  const user = db.prepare("SELECT id, email, name, department, role, must_change_password, created_at FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ ...user, must_change_password: !!user.must_change_password });
});

module.exports = router;
