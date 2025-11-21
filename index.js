import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(express.json());
app.use(cors());

// Initialize OpenAI Client
const client = new OpenAI({
  apiKey: process.env.OPENAI_KEY
});

/* ==========================================================
   1️⃣ CLASS 1 TEACHING (Slides + Questions)
   ========================================================== */
app.post("/teach/class1", async (req, res) => {
  try {
    const { name = "Student", topic = "Addition" } = req.body;

    const prompt = `
You are EBUDDY, a friendly math tutor for Class 1.

Return ONLY this JSON structure:

{
  "slides": [
    {"text": "", "visual": ""}
  ],
  "questions": [
    {"id": "q1", "prompt": "", "options": [], "answer": "", "hint": ""}
  ],
  "word_problem": {
    "prompt": "",
    "answer": "",
    "hint": ""
  }
}

Rules:
- Use class 1 level simple words
- Use apples, toys, balloons as visuals
- DO NOT add anything outside JSON
Topic: ${topic}
Student Name: ${name}
    `;

    const response = await client.responses.create({
      model: "gpt-5-nano",
      input: prompt
    });

    const jsonText = response.output_text;
    const data = JSON.parse(jsonText);

    res.json(data);
  } catch (err) {
    console.log("Lesson Error:", err);
    res.status(500).json({ error: "Failed to generate lesson" });
  }
});

/* ==========================================================
   2️⃣ ASK QUESTION (Text → Simple Math Explanation)
   ========================================================== */
app.post("/ask", async (req, res) => {
  try {
    const { question, classGrade = 1 } = req.body;

    const prompt = `
You are EBUDDY, a friendly Class ${classGrade} math teacher.
Explain the answer very simply using toys or apples.

Student question: "${question}"
    `;

    const response = await client.responses.create({
      model: "gpt-5-nano",
      input: prompt
    });

    const answer = response.output_text;

    res.json({ answer });

  } catch (err) {
    console.log("Ask Error:", err);
    res.status(500).json({ error: "No response" });
  }
});

/* ==========================================================
   START SERVER
   ========================================================== */
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`EBUDDY backend running on port ${PORT}`);
});
