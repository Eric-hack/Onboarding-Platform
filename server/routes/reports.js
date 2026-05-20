const express = require("express");
const router = express.Router();
const db = require("../db");
const { requireAuth, requireRole } = require("../middleware");

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getEmployeeStats(userId) {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  if (!user) return null;

  const progress = db.prepare("SELECT * FROM training_progress WHERE user_id = ?").all(userId);
  const assigned = db.prepare("SELECT module_id FROM assigned_modules WHERE user_id = ?").all(userId).map(r => r.module_id);
  const failures = db.prepare("SELECT COUNT(*) as c FROM activity_log WHERE user_id = ? AND type = 'quiz_fail'").get(userId)?.c || 0;
  const policiesDone = progress.some(p => p.section === "policies" && p.module_id === "final_quiz" && p.status === "passed");
  const deptDone = progress.some(p => p.section === "dept_training" && p.module_id === "final_quiz" && p.status === "passed");
  const completedAt = progress.find(p => p.section === "dept_training" && p.module_id === "final_quiz" && p.status === "passed")?.completed_at || null;
  const modulesPassed = progress.filter(p => p.status === "passed").length;
  const totalAttempts = progress.reduce((sum, p) => sum + (p.attempts || 0), 0);

  return { user, policiesDone, deptDone, completedAt, modulesPassed, totalAttempts, failures, assigned, progress };
}

function getAllEmployeeStats() {
  const employees = db.prepare("SELECT id FROM users WHERE role = 'employee' AND is_active = 1 ORDER BY name").all();
  return employees.map(e => getEmployeeStats(e.id)).filter(Boolean);
}

// ─── JSON REPORT (used internally for PDF/Excel generation) ──────────────────

// GET /api/reports/summary — all employees summary JSON
router.get("/summary", requireAuth, requireRole("hradmin", "sysadmin"), (req, res) => {
  const stats = getAllEmployeeStats();
  const now = new Date();
  res.json({
    generated_at: now.toISOString(),
    generated_by: req.user.name,
    total_employees: stats.length,
    completed: stats.filter(s => s.policiesDone && s.deptDone).length,
    policies_done: stats.filter(s => s.policiesDone).length,
    dept_done: stats.filter(s => s.deptDone).length,
    employees: stats.map(s => ({
      id: s.user.id,
      name: s.user.name,
      email: s.user.email,
      department: s.user.department,
      policies_done: s.policiesDone,
      dept_training_done: s.deptDone,
      overall_status: s.policiesDone && s.deptDone ? "Complete" : s.policiesDone ? "Policies Done" : s.deptDone ? "Training Done" : "In Progress",
      completion_date: s.completedAt,
      modules_passed: s.modulesPassed,
      total_attempts: s.totalAttempts,
      quiz_failures: s.failures,
      joined: s.user.created_at,
    }))
  });
});

// GET /api/reports/employee/:id — single employee detail JSON
router.get("/employee/:id", requireAuth, requireRole("hradmin", "sysadmin"), (req, res) => {
  const s = getEmployeeStats(req.params.id);
  if (!s) return res.status(404).json({ error: "Employee not found" });
  res.json(s);
});

// ─── CSV EXPORT ───────────────────────────────────────────────────────────────

// GET /api/reports/csv — full CSV of all employees
router.get("/csv", requireAuth, requireRole("hradmin", "sysadmin"), (req, res) => {
  const stats = getAllEmployeeStats();
  const now = new Date().toLocaleDateString("en-GB");

  const headers = [
    "Name", "Email", "Department", "Status",
    "Policies Complete", "Dept Training Complete",
    "Completion Date", "Modules Passed",
    "Total Quiz Attempts", "Quiz Failures", "Date Joined"
  ];

  const rows = stats.map(s => [
    `"${s.user.name}"`,
    `"${s.user.email}"`,
    `"${s.user.department}"`,
    `"${s.policiesDone && s.deptDone ? "Complete" : s.policiesDone ? "Policies Done" : "In Progress"}"`,
    s.policiesDone ? "Yes" : "No",
    s.deptDone ? "Yes" : "No",
    `"${s.completedAt ? new Date(s.completedAt).toLocaleDateString("en-GB") : "—"}"`,
    s.modulesPassed,
    s.totalAttempts,
    s.failures,
    `"${new Date(s.user.created_at).toLocaleDateString("en-GB")}"`
  ]);

  const csv = [
    `"Teachers Fund — Onboarding Report — Generated: ${now} by ${req.user.name}"`,
    "",
    headers.join(","),
    ...rows.map(r => r.join(","))
  ].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="onboarding-report-${Date.now()}.csv"`);
  res.send(csv);
});

// ─── HTML REPORT (rendered as printable PDF in browser) ───────────────────────

// GET /api/reports/pdf-html — printable HTML report
router.get("/pdf-html", requireAuth, requireRole("hradmin", "sysadmin"), (req, res) => {
  const stats = getAllEmployeeStats();
  const now = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const complete = stats.filter(s => s.policiesDone && s.deptDone).length;
  const pct = stats.length ? Math.round((complete / stats.length) * 100) : 0;

  const deptCounts = {};
  const deptComplete = {};
  for (const s of stats) {
    const d = s.user.department;
    deptCounts[d] = (deptCounts[d] || 0) + 1;
    if (s.policiesDone && s.deptDone) deptComplete[d] = (deptComplete[d] || 0) + 1;
  }

  const deptRows = Object.keys(deptCounts).sort().map(dept => {
    const total = deptCounts[dept];
    const done = deptComplete[dept] || 0;
    const pctDept = Math.round((done / total) * 100);
    return `<tr>
      <td>${dept}</td><td>${total}</td><td>${done}</td>
      <td>${total - done}</td>
      <td><div style="background:#e8ecf0;border-radius:4px;height:8px;width:120px;display:inline-block;">
        <div style="width:${pctDept}%;height:100%;background:${pctDept===100?"#1a7a4a":"#1a5276"};border-radius:4px;"></div>
      </div> ${pctDept}%</td>
    </tr>`;
  }).join("");

  const empRows = stats.map(s => {
    const status = s.policiesDone && s.deptDone ? "Complete" : s.policiesDone ? "Policies Done" : "In Progress";
    const color = s.policiesDone && s.deptDone ? "#1a7a4a" : s.policiesDone ? "#d68910" : "#c0392b";
    return `<tr>
      <td>${s.user.name}</td>
      <td>${s.user.email}</td>
      <td>${s.user.department}</td>
      <td style="color:${color};font-weight:600;">${status}</td>
      <td style="text-align:center;">${s.policiesDone ? "✓" : "✗"}</td>
      <td style="text-align:center;">${s.deptDone ? "✓" : "✗"}</td>
      <td>${s.completedAt ? new Date(s.completedAt).toLocaleDateString("en-GB") : "—"}</td>
      <td style="text-align:center;">${s.failures}</td>
    </tr>`;
  }).join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Onboarding Report — Teachers Fund</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 13px; color: #1a2533; padding: 40px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #1a5276; padding-bottom: 20px; margin-bottom: 28px; }
    .header h1 { font-size: 22px; color: #1a5276; margin-bottom: 4px; }
    .header p { color: #666; font-size: 12px; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
    .stat { background: #f4f6f8; border-radius: 8px; padding: 16px; }
    .stat .value { font-size: 28px; font-weight: 700; color: #1a5276; }
    .stat .label { font-size: 11px; color: #888; margin-top: 4px; }
    .section-title { font-size: 14px; font-weight: 700; color: #1a2533; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
    th { background: #1a5276; color: #fff; padding: 10px 12px; text-align: left; font-size: 11px; letter-spacing: 0.5px; }
    td { padding: 9px 12px; border-bottom: 1px solid #f0f3f6; font-size: 12px; }
    tr:nth-child(even) td { background: #f9fafb; }
    .footer { border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 11px; color: #aaa; display: flex; justify-content: space-between; }
    @media print {
      body { padding: 20px; }
      button { display: none !important; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>◈ Teachers Fund — Onboarding Report</h1>
      <p>Generated: ${now} &nbsp;·&nbsp; By: ${req.user.name} &nbsp;·&nbsp; Confidential — HR Use Only</p>
    </div>
    <button class="no-print" onclick="window.print()" style="background:#1a5276;color:#fff;border:none;border-radius:6px;padding:10px 20px;font-size:13px;font-weight:600;cursor:pointer;">
      Print / Save as PDF
    </button>
  </div>

  <div class="stats-grid">
    <div class="stat"><div class="value">${stats.length}</div><div class="label">Total Employees</div></div>
    <div class="stat"><div class="value" style="color:#1a7a4a;">${complete}</div><div class="label">Fully Completed</div></div>
    <div class="stat"><div class="value" style="color:#d68910;">${stats.length - complete}</div><div class="label">Still In Progress</div></div>
    <div class="stat"><div class="value" style="color:#7d3c98;">${pct}%</div><div class="label">Completion Rate</div></div>
  </div>

  <div class="section-title">Completion by Department</div>
  <table>
    <thead><tr><th>Department</th><th>Total Staff</th><th>Completed</th><th>Pending</th><th>Progress</th></tr></thead>
    <tbody>${deptRows}</tbody>
  </table>

  <div class="section-title">Employee Detail</div>
  <table>
    <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Status</th><th>Policies</th><th>Dept. Training</th><th>Completed</th><th>Failures</th></tr></thead>
    <tbody>${empRows}</tbody>
  </table>

  <div class="footer">
    <span>Teachers Fund — OnboardIQ Portal &nbsp;·&nbsp; CONFIDENTIAL</span>
    <span>Report generated on ${now}</span>
  </div>
</body>
</html>`;

  res.setHeader("Content-Type", "text/html");
  res.send(html);
});

module.exports = router;