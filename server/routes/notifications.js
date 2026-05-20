const express = require("express");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const db = require("../db");
const { requireAuth, requireRole } = require("../middleware");
const { sendReminderEmail } = require("../email");

// ─── NOTIFICATION SETTINGS TABLE (created if not exists) ─────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS notification_settings (
    id TEXT PRIMARY KEY DEFAULT 'singleton',
    reminder_days INTEGER NOT NULL DEFAULT 7,
    enabled INTEGER NOT NULL DEFAULT 1,
    last_run TEXT,
    updated_at TEXT DEFAULT (datetime('now')),
    updated_by TEXT
  );
  INSERT OR IGNORE INTO notification_settings (id, reminder_days, enabled)
  VALUES ('singleton', 7, 1);
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS notification_log (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    email TEXT NOT NULL,
    sent_at TEXT NOT NULL DEFAULT (datetime('now')),
    success INTEGER NOT NULL DEFAULT 1,
    error TEXT
  );
`);

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getIncompleteEmployees(reminderDays) {
  // Get employees who joined more than reminderDays ago and haven't fully completed
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - reminderDays);
  const cutoffStr = cutoff.toISOString();

  const employees = db.prepare(`
    SELECT u.id, u.name, u.email, u.department, u.created_at
    FROM users u
    WHERE u.role = 'employee' AND u.is_active = 1 AND u.created_at <= ?
  `).all(cutoffStr);

  return employees.filter(emp => {
    const policiesDone = db.prepare(
      "SELECT COUNT(*) as c FROM training_progress WHERE user_id=? AND section='policies' AND module_id='final_quiz' AND status='passed'"
    ).get(emp.id)?.c > 0;
    const deptDone = db.prepare(
      "SELECT COUNT(*) as c FROM training_progress WHERE user_id=? AND section='dept_training' AND module_id='final_quiz' AND status='passed'"
    ).get(emp.id)?.c > 0;
    return !(policiesDone && deptDone);
  }).map(emp => {
    const policiesDone = db.prepare(
      "SELECT COUNT(*) as c FROM training_progress WHERE user_id=? AND section='policies' AND module_id='final_quiz' AND status='passed'"
    ).get(emp.id)?.c > 0;
    const deptDone = db.prepare(
      "SELECT COUNT(*) as c FROM training_progress WHERE user_id=? AND section='dept_training' AND module_id='final_quiz' AND status='passed'"
    ).get(emp.id)?.c > 0;
    const daysElapsed = Math.floor((Date.now() - new Date(emp.created_at)) / (1000 * 60 * 60 * 24));
    return { ...emp, policiesDone, deptDone, daysElapsed };
  });
}

async function runReminderJob(triggeredBy = "scheduler") {
  const settings = db.prepare("SELECT * FROM notification_settings WHERE id='singleton'").get();
  if (!settings.enabled) return { sent: 0, skipped: 0, message: "Notifications disabled" };

  const incomplete = getIncompleteEmployees(settings.reminder_days);
  let sent = 0, failed = 0;

  for (const emp of incomplete) {
    // Don't re-send to same person within 24 hours
    const recentlySent = db.prepare(
      "SELECT id FROM notification_log WHERE user_id=? AND sent_at >= datetime('now', '-1 day')"
    ).get(emp.id);
    if (recentlySent) { continue; }

    const result = await sendReminderEmail({
      to: emp.email, name: emp.name, daysElapsed: emp.daysElapsed,
      policiesDone: emp.policiesDone, deptDone: emp.deptDone, dept: emp.department
    });

    db.prepare(
      "INSERT INTO notification_log (id, user_id, type, email, success, error) VALUES (?,?,?,?,?,?)"
    ).run(uuidv4(), emp.id, "reminder", emp.email, result.success ? 1 : 0, result.error || null);

    db.prepare(
      "INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)"
    ).run(uuidv4(), emp.id, "reminder_sent",
      `Reminder email sent (${emp.daysElapsed} days since joining, policies: ${emp.policiesDone}, dept: ${emp.deptDone})`
    );

    if (result.success) sent++; else failed++;
  }

  db.prepare("UPDATE notification_settings SET last_run=datetime('now') WHERE id='singleton'").run();
  console.log(`[Notifications] Sent: ${sent}, Failed: ${failed}, Skipped (recently sent): ${incomplete.length - sent - failed}`);
  return { sent, failed, total_eligible: incomplete.length };
}

// ─── ROUTES ───────────────────────────────────────────────────────────────────

// GET /api/notifications/settings
router.get("/settings", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const s = db.prepare("SELECT * FROM notification_settings WHERE id='singleton'").get();
  res.json({ ...s, enabled: !!s.enabled });
});

// PATCH /api/notifications/settings
router.patch("/settings", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { reminder_days, enabled } = req.body;
  if (reminder_days !== undefined && (reminder_days < 1 || reminder_days > 365)) {
    return res.status(400).json({ error: "reminder_days must be between 1 and 365" });
  }
  const current = db.prepare("SELECT * FROM notification_settings WHERE id='singleton'").get();
  db.prepare(`
    UPDATE notification_settings SET
      reminder_days=?, enabled=?, updated_at=datetime('now'), updated_by=?
    WHERE id='singleton'
  `).run(
    reminder_days ?? current.reminder_days,
    enabled !== undefined ? (enabled ? 1 : 0) : current.enabled,
    req.user.id
  );
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "settings_updated",
    `Updated notification settings: days=${reminder_days ?? current.reminder_days}, enabled=${enabled ?? !!current.enabled}`
  );
  res.json({ message: "Settings updated" });
});

// POST /api/notifications/send-now — manual trigger
router.post("/send-now", requireAuth, requireRole("hradmin","sysadmin"), async (req, res) => {
  db.prepare("INSERT INTO activity_log (id, user_id, type, detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "notifications_triggered", "Manually triggered reminder emails"
  );
  const result = await runReminderJob(req.user.name);
  res.json({ ...result, message: `Done. ${result.sent} reminder${result.sent !== 1 ? "s" : ""} sent.` });
});

// GET /api/notifications/preview — see who would get a reminder
router.get("/preview", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const settings = db.prepare("SELECT * FROM notification_settings WHERE id='singleton'").get();
  const employees = getIncompleteEmployees(settings.reminder_days);
  res.json({ reminder_days: settings.reminder_days, eligible_count: employees.length, employees });
});

// GET /api/notifications/log — recent notification history
router.get("/log", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const logs = db.prepare(`
    SELECT nl.*, u.name as employee_name, u.department
    FROM notification_log nl
    JOIN users u ON nl.user_id = u.id
    ORDER BY nl.sent_at DESC LIMIT 200
  `).all();
  res.json(logs);
});

// ─── DAILY SCHEDULER ─────────────────────────────────────────────────────────
// Runs every 24 hours from when the server starts
function startScheduler() {
  const INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours
  console.log("[Notifications] Daily reminder scheduler started.");
  setInterval(async () => {
    console.log("[Notifications] Running scheduled reminder job...");
    await runReminderJob("daily-scheduler");
  }, INTERVAL_MS);
}

module.exports = { router, startScheduler, runReminderJob };