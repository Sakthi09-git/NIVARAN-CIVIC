// ============================================================
//   NIVARAN — GEMINI AI SERVICE
//   This file handles all AI API calls to Google Gemini
//   You do NOT need to edit this file
// ============================================================

import GEMINI_API_KEY from "./config";

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Generates a formal complaint description from citizen keywords
 * @param {string} keywords - Raw words typed by citizen eg "road broken near temple"
 * @param {string} category - Issue category eg "pothole", "garbage"
 * @param {string} location - Location entered by citizen
 * @returns {string} - Formal complaint description
 */
export async function generateComplaintDescription(keywords, category, location) {
  // Check if API key is set
  if (
    !GEMINI_API_KEY ||
    GEMINI_API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE"
  ) {
    throw new Error(
      "API key not set. Please open src/config.js and add your Gemini API key."
    );
  }

  const prompt = `You are helping a citizen file a civic complaint in Coimbatore, India.

Issue Category: ${category}
Location: ${location || "not specified"}
Keywords from citizen: "${keywords}"

Write ONE clear, formal complaint description in exactly 2 sentences.
- Be specific about the issue and its impact on citizens
- Sound like an official municipal complaint
- Do NOT add greetings, bullet points, subject lines, or extra explanation
- Return ONLY the 2-sentence description, nothing else`;

  const requestBody = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 150,
    },
  };

  const response = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error?.message || "Gemini API error");
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error("No response from Gemini");
  return text.trim();
}
