const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const OpenAI = require("openai");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const db = require("../db");
const { requireAuth, requireRole } = require("../middleware");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are accepted"));
  }
});

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function buildPrompt(text, count, existingTitles) {
  const existingNote = existingTitles.length > 0
    ? `\n\nThe course already has these questions — do NOT repeat them:\n${existingTitles.map((t, i) => `${i + 1}. ${t}`).join("\n")}`
    : "";
  return `You are an expert training course designer for Teachers Fund, a financial institution in Ghana. Generate high-quality multiple-choice quiz questions based on the training content provided.

CONTENT:
---
${text.slice(0, 12000)}
---
${existingNote}

INSTRUCTIONS:
- Generate exactly ${count} multiple-choice questions
- Each question tests genuine understanding, not just memory of exact wording
- Each question has exactly 4 answer options
- Exactly one option is correct
- Wrong options are plausible but clearly incorrect
- Cover different parts of the content
- Use clear, professional language suitable for financial institution employees
- True/False questions acceptable but maximum 2 per set

Respond with ONLY valid JSON, no markdown:
{"questions":[{"question":"Question text?","options":["Option A","Option B","Option C","Option D"],"correct_index":0,"explanation":"Why this answer is correct."}]}

correct_index is 0-based.`;
}

async function extractPdfText(buffer) {
  try {
    const data = await pdfParse(buffer);
    return data.text?.trim() || "";
  } catch {
    throw new Error("Could not read PDF. Ensure the file is not password-protected or a scanned image.");
  }
}

async function generateWithOpenAI(prompt) {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 4096,
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: "You are an expert training course designer. Always respond with valid JSON only." },
      { role: "user", content: prompt }
    ]
  });

  const raw = completion.choices[0]?.message?.content || "";
  let parsed;
  try { parsed = JSON.parse(raw); } catch { throw new Error("AI returned invalid JSON. Please try again."); }

  if (!parsed.questions || !Array.isArray(parsed.questions)) {
    throw new Error("AI response did not contain a questions array.");
  }

  const validated = parsed.questions.filter(q =>
    q.question &&
    Array.isArray(q.options) &&
    q.options.length >= 2 &&
    typeof q.correct_index === "number" &&
    q.correct_index >= 0 &&
    q.correct_index < q.options.length
  );

  if (validated.length === 0) throw new Error("AI did not return any valid questions. Please try again.");
  return validated;
}

function handleOpenAIError(e, res) {
  console.error("OpenAI error:", e?.status, e?.message);
  if (e?.status === 401) return res.status(401).json({ error: "Invalid OpenAI API key. Check OPENAI_API_KEY in your server .env file." });
  if (e?.status === 429) return res.status(429).json({ error: "OpenAI rate limit reached. Please wait a moment and try again." });
  if (e?.status === 402 || e?.code === "insufficient_quota") return res.status(402).json({ error: "OpenAI quota exceeded. Check your billing at platform.openai.com" });
  return res.status(500).json({ error: e?.message || "AI generation failed. Please try again." });
}

// POST /api/ai/generate-from-pdf
router.post("/generate-from-pdf", requireAuth, requireRole("hradmin","sysadmin"), upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No PDF file uploaded" });
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "OPENAI_API_KEY is not set in your server .env file." });

    const courseId = req.body.course_id;
    const count = Math.min(parseInt(req.body.count) || 5, 15);

    const text = await extractPdfText(req.file.buffer);
    if (!text || text.length < 100) {
      return res.status(400).json({ error: "Could not extract enough text from the PDF. It may be a scanned image — please use a text-based PDF or paste the transcript instead." });
    }

    const existing = courseId
      ? db.prepare("SELECT question FROM cms_questions WHERE course_id=?").all(courseId).map(q => q.question)
      : [];

    const questions = await generateWithOpenAI(buildPrompt(text, count, existing));

    db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
      uuidv4(), req.user.id, "ai_questions_generated",
      `Generated ${questions.length} questions from PDF "${req.file.originalname}"${courseId ? ` for course ${courseId}` : ""}`
    );

    res.json({ questions, source: "pdf", filename: req.file.originalname, text_length: text.length, message: `Generated ${questions.length} questions from "${req.file.originalname}"` });
  } catch (e) { handleOpenAIError(e, res); }
});

// POST /api/ai/generate-from-text
router.post("/generate-from-text", requireAuth, requireRole("hradmin","sysadmin"), async (req, res) => {
  try {
    const { text, course_id, count = 5 } = req.body;
    if (!text || text.trim().length < 50) return res.status(400).json({ error: "Please provide at least 50 characters of text or transcript." });
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "OPENAI_API_KEY is not set in your server .env file." });

    const questionCount = Math.min(parseInt(count) || 5, 15);
    const existing = course_id
      ? db.prepare("SELECT question FROM cms_questions WHERE course_id=?").all(course_id).map(q => q.question)
      : [];

    const questions = await generateWithOpenAI(buildPrompt(text.trim(), questionCount, existing));

    db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
      uuidv4(), req.user.id, "ai_questions_generated",
      `Generated ${questions.length} questions from text (${text.length} chars)${course_id ? ` for course ${course_id}` : ""}`
    );

    res.json({ questions, source: "text", text_length: text.length, message: `Generated ${questions.length} questions from transcript` });
  } catch (e) { handleOpenAIError(e, res); }
});

// POST /api/ai/save-questions
router.post("/save-questions", requireAuth, requireRole("hradmin","sysadmin"), (req, res) => {
  const { course_id, questions } = req.body;
  if (!course_id) return res.status(400).json({ error: "course_id is required" });
  if (!questions?.length) return res.status(400).json({ error: "No questions to save" });

  const course = db.prepare("SELECT id, title FROM cms_courses WHERE id=?").get(course_id);
  if (!course) return res.status(404).json({ error: "Course not found" });

  const maxOrder = db.prepare("SELECT MAX(sort_order) as m FROM cms_questions WHERE course_id=?").get(course_id)?.m || 0;
  const insert = db.prepare("INSERT INTO cms_questions (id,course_id,question,question_type,options,correct_index,sort_order) VALUES (?,?,?,?,?,?,?)");

  let saved = 0;
  db.transaction(() => {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question || !q.options?.length) continue;
      insert.run(uuidv4(), course_id, q.question, "mcq", JSON.stringify(q.options), q.correct_index ?? 0, maxOrder + i + 1);
      saved++;
    }
  })();

  db.prepare("INSERT INTO activity_log (id,user_id,type,detail) VALUES (?,?,?,?)").run(
    uuidv4(), req.user.id, "ai_questions_saved",
    `Saved ${saved} AI-generated questions to course "${course.title}"`
  );

  res.json({ saved, message: `${saved} question${saved !== 1 ? "s" : ""} saved to "${course.title}"` });
});

module.exports = router;