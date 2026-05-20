require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

// Initialize DB (creates tables + seeds data on first run)
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// Request logger (dev)
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/training", require("./routes/training"));
app.use("/api/reports", require("./routes/reports"));
app.use("/api/audit", require("./routes/audit"));
app.use("/api/cms", require("./routes/cms"));
app.use("/api/ai", require("./routes/ai"));

// Notifications — router + scheduler
const { router: notifRouter, startScheduler } = require("./routes/notifications");
app.use("/api/notifications", notifRouter);

// Health check
app.get("/api/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

// ─── ERROR HANDLER ────────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`\n OnboardIQ API running on http://localhost:${PORT}`);
  console.log(` Database: ${path.join(__dirname, "onboardiq.db")}`);
  console.log(` Env: ${process.env.NODE_ENV || "development"}\n`);

  // Start daily reminder scheduler
  startScheduler();
});