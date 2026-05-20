const express = require("express");
const router = express.Router();
const db = require("../db");
const { requireAuth, requireRole } = require("../middleware");

// GET /api/audit — get full audit log (sysadmin only for full log, hradmin sees limited)
router.get("/", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { type, user_id, from, to, limit = 200 } = req.query;

  // HR admins can see all events except account management ones (password resets, user creation)
  const hiddenForHR = ["password_reset","user_created","password_change"];
  const isSysAdmin = req.user.role === "sysadmin";

  let query = `
    SELECT
      al.id, al.type, al.detail, al.created_at, al.metadata,
      actor.name as actor_name, actor.email as actor_email, actor.role as actor_role,
      target.name as target_name, target.email as target_email, target.department as target_dept
    FROM activity_log al
    JOIN users actor ON al.user_id = actor.id
    LEFT JOIN users target ON (
      CASE
        WHEN al.type IN ('module_assigned','module_unassigned','password_reset','bulk_assign')
          THEN al.detail LIKE '%' || target.name || '%'
        ELSE 0
      END
    )
    WHERE 1=1
  `;

  const params = [];

  if (!isSysAdmin) {
    query += ` AND al.type NOT IN (${hiddenForHR.map(() => "?").join(",")})`;
    params.push(...hiddenForHR);
  }
  if (type) { query += " AND al.type = ?"; params.push(type); }
  if (user_id) { query += " AND al.user_id = ?"; params.push(user_id); }
  if (from) { query += " AND al.created_at >= ?"; params.push(from); }
  if (to) { query += " AND al.created_at <= ?"; params.push(to + " 23:59:59"); }

  query += ` ORDER BY al.created_at DESC LIMIT ?`;
  params.push(Math.min(parseInt(limit) || 200, 500));

  const logs = db.prepare(query).all(...params);
  res.json(logs);
});

// GET /api/audit/stats — quick stats for the audit dashboard
router.get("/stats", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const stats = {
    total_events: db.prepare("SELECT COUNT(*) as c FROM activity_log").get().c,
    events_today: db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE created_at >= ?").get(today).c,
    logins_today: db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE type='login' AND created_at >= ?").get(today).c,
    quiz_failures_today: db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE type='quiz_fail' AND created_at >= ?").get(today).c,
    modules_assigned_total: db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE type IN ('module_assigned','bulk_assign')").get().c,
    password_resets_total: db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE type='password_reset'").get().c,
    users_created_total: db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE type='user_created'").get().c,
    reminders_sent_total: db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE type='reminder_sent'").get().c,
  };
  res.json(stats);
});

// GET /api/audit/types — distinct event types for filter dropdown
router.get("/types", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const types = db.prepare("SELECT DISTINCT type FROM activity_log ORDER BY type").all().map(r => r.type);
  res.json(types);
});

module.exports = router;