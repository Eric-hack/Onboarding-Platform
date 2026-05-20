// ─── API CLIENT ───────────────────────────────────────────────────────────────
const BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

function getToken() { return localStorage.getItem("oiq_token"); }
function setToken(t) { localStorage.setItem("oiq_token", t); }
function clearToken() { localStorage.removeItem("oiq_token"); }

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const api = {
  // ── Auth ──────────────────────────────────────────────────────────────────
  login: (email, password) => request("POST", "/auth/login", { email, password }),
  changePassword: (new_password) => request("POST", "/auth/change-password", { new_password }),
  me: () => request("GET", "/auth/me"),

  // ── Users (admin) ─────────────────────────────────────────────────────────
  getUsers: () => request("GET", "/users"),
  getUser: (id) => request("GET", `/users/${id}`),
  createUser: (data) => request("POST", "/users", data),
  updateUser: (id, data) => request("PATCH", `/users/${id}`, data),
  resetPassword: (id) => request("POST", `/users/${id}/reset-password`),
  getUserActivity: (id) => request("GET", `/users/${id}/activity`),
  getUserProgress: (id) => request("GET", `/users/${id}/progress`),

  // ── Training ──────────────────────────────────────────────────────────────
  saveProgress: (data) => request("POST", "/training/progress", data),
  myProgress: () => request("GET", "/training/my-progress"),
  assignModule: (user_id, module_id) => request("POST", "/training/assign", { user_id, module_id }),
  removeModule: (user_id, module_id) => request("DELETE", "/training/assign", { user_id, module_id }),
  assignDepartment: (department, module_id) => request("POST", "/training/assign-department", { department, module_id }),
  sendCertificate: () => request("POST", "/training/certificate"),

  // ── Reports ───────────────────────────────────────────────────────────────
  reportSummary: () => request("GET", "/reports/summary"),
  downloadCsv: async () => {
    const res = await fetch(`${BASE}/reports/csv`, { headers: { Authorization: `Bearer ${getToken()}` } });
    if (!res.ok) throw new Error("Could not generate report");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `onboarding-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
  openPdfReport: async () => {
    const res = await fetch(`${BASE}/reports/pdf-html`, { headers: { Authorization: `Bearer ${getToken()}` } });
    if (!res.ok) throw new Error("Could not generate report");
    const html = await res.text();
    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  getNotifSettings: () => request("GET", "/notifications/settings"),
  updateNotifSettings: (data) => request("PATCH", "/notifications/settings", data),
  sendRemindersNow: () => request("POST", "/notifications/send-now"),
  notifPreview: () => request("GET", "/notifications/preview"),
  notifLog: () => request("GET", "/notifications/log"),

  // ── Audit Log ─────────────────────────────────────────────────────────────
  getAuditLog: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))
    ).toString();
    return request("GET", `/audit${qs ? "?" + qs : ""}`);
  },
  getAuditStats: () => request("GET", "/audit/stats"),
  getAuditTypes: () => request("GET", "/audit/types"),

  // ── CMS Courses (admin) ───────────────────────────────────────────────────
  getCourses: (params = {}) => {
    const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString();
    return request("GET", `/cms/courses${qs ? "?" + qs : ""}`);
  },
  getCourse: (id) => request("GET", `/cms/courses/${id}`),
  createCourse: (data) => request("POST", "/cms/courses", data),
  updateCourse: (id, data) => request("PATCH", `/cms/courses/${id}`, data),
  deleteCourse: (id) => request("DELETE", `/cms/courses/${id}`),
  addQuestion: (courseId, data) => request("POST", `/cms/courses/${courseId}/questions`, data),
  updateQuestion: (courseId, qId, data) => request("PATCH", `/cms/courses/${courseId}/questions/${qId}`, data),
  deleteQuestion: (courseId, qId) => request("DELETE", `/cms/courses/${courseId}/questions/${qId}`),
  assignCourseToUser: (user_id, course_id) => request("POST", "/cms/assign/user", { user_id, course_id }),
  removeCourseFromUser: (user_id, course_id) => request("DELETE", "/cms/assign/user", { user_id, course_id }),
  assignCourseToDept: (department, course_id) => request("POST", "/cms/assign/department", { department, course_id }),
  removeCourseFromDept: (department, course_id) => request("DELETE", "/cms/assign/department", { department, course_id }),
  getCmsAnalytics: () => request("GET", "/cms/analytics"),
  getCmsUserAnalytics: (id) => request("GET", `/cms/analytics/user/${id}`),

  // ── CMS Courses (employee) ────────────────────────────────────────────────
  getMyCourses: () => request("GET", "/cms/courses/my"),
  trackTime: (course_id, seconds_spent, video_progress_pct, video_completed) =>
    request("POST", "/cms/time", { course_id, seconds_spent, video_progress_pct, video_completed }),

  // ── AI Question Generation ────────────────────────────────────────────────
  generateFromPdf: async (file, courseId, count = 5) => {
    const formData = new FormData();
    formData.append("file", file);
    if (courseId) formData.append("course_id", courseId);
    formData.append("count", String(count));
    const res = await fetch(`${BASE}/ai/generate-from-pdf`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to generate questions");
    return data;
  },
  generateFromText: (text, courseId, count = 5) =>
    request("POST", "/ai/generate-from-text", { text, course_id: courseId, count }),
  saveAiQuestions: (courseId, questions) =>
    request("POST", "/ai/save-questions", { course_id: courseId, questions }),

  // ── Token helpers ─────────────────────────────────────────────────────────
  setToken, getToken, clearToken
};