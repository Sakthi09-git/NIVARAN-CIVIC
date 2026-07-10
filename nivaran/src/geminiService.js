// ============================================================
//   NIVARAN — Gemini AI Service
//   This file handles all AI API calls to Google Gemini
// ============================================================

import { GEMINI_API_KEY } from "./config";

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Generates a formal civic complaint description from keywords
 * @param {string} keywords - Short keywords typed by citizen
 * @param {string} category - Issue category (pothole, garbage etc.)
 * @param {string} location - Location entered by citizen
 * @returns {Promise<string>} - Formal complaint description
 */
export async function generateComplaintDescription(keywords, category, location) {

  // Check if API key is configured
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE") {
    throw new Error("API key not configured. Please add your Gemini API key in src/config.js");
  }

  const prompt = `You are helping a citizen file a civic complaint in Coimbatore, India.

Issue Category: ${category}
Location: ${location || "not specified"}
Keywords from citizen: "${keywords}"

Write ONE clear formal complaint description in exactly 2 sentences.
Rules:
- Be specific about the issue and its impact on public safety
- Sound like an official municipal complaint
- Do NOT include greetings, bullet points, or extra explanation
- Return ONLY the 2-sentence description, nothing else`;

  const requestBody = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 150,
    }
  };

  const response = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error?.message || "Gemini API call failed");
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

  if (!text) throw new Error("No response from Gemini");
  return text;
}
