import express from "express";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function validateSubmission(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Please provide your contact details and message." };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const visitDate = typeof body.visitDate === "string" ? body.visitDate.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (
    (body.phone !== undefined && typeof body.phone !== "string") ||
    (body.visitDate !== undefined && typeof body.visitDate !== "string")
  ) {
    return { error: "Please check your phone number and visit date." };
  }
  if (!name || name.length > 100) {
    return { error: "Please enter your name (up to 100 characters)." };
  }
  if (!emailPattern.test(email) || email.length > 254) {
    return { error: "Please enter a valid email address." };
  }
  if (phone.length > 40) {
    return { error: "Phone numbers must be 40 characters or fewer." };
  }
  if (
    visitDate &&
    (!datePattern.test(visitDate) ||
      Number.isNaN(Date.parse(`${visitDate}T00:00:00.000Z`)) ||
      new Date(`${visitDate}T00:00:00.000Z`).toISOString().slice(0, 10) !== visitDate)
  ) {
    return { error: "Please enter a valid visit date." };
  }
  if (!message || message.length > 2000) {
    return { error: "Please enter a message (up to 2,000 characters)." };
  }

  return { value: { name, email, phone, visitDate, message } };
}

export function createApp(db) {
  const app = express();
  const saveSubmission = db.prepare(`
    INSERT INTO contact_submissions (name, email, phone, visit_date, message)
    VALUES (?, ?, ?, ?, ?)
  `);

  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/contact", (req, res) => {
    const submission = validateSubmission(req.body);
    if ("error" in submission) {
      return res.status(400).json({ error: submission.error });
    }

    const result = saveSubmission.run(
      submission.value.name,
      submission.value.email,
      submission.value.phone,
      submission.value.visitDate,
      submission.value.message,
    );

    return res.status(201).json({
      message: "Thanks for reaching out. Your message has been received.",
      id: Number(result.lastInsertRowid),
    });
  });

  app.use((error, _req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }
    if (error?.type === "entity.too.large") {
      return res.status(413).json({ error: "Your message is too large. Please shorten it and try again." });
    }
    if (error instanceof SyntaxError && "body" in error) {
      return res.status(400).json({ error: "Please send a valid request." });
    }
    console.error("API request failed:", error);
    return res.status(500).json({ error: "We couldn't send your message right now. Please try again later." });
  });

  return app;
}
