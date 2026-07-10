// ============================================================
//   NIVARAN — GEMINI API CONFIGURATION
//   Step 1: Go to https://aistudio.google.com/app/apikey
//   Step 2: Click "Create API Key" (it is free)
//   Step 3: Copy the key and paste it below replacing the placeholder
// ============================================================

const GEMINI_API_KEY = "PASTE_YOUR_GEMINI_API_KEY_HERE";

// ============================================================
//   DO NOT change anything below this line
// ============================================================

export const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

export async function generateComplaintDescription(keywords, category, location) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE") {
    throw new Error("NO_API_KEY");
  }

  const prompt = `You are helping a citizen of Coimbatore, India file a civic complaint.
Category of issue: ${category}
Location: ${location || "not specified"}
Keywords from citizen: "${keywords}"
Write ONE clear, formal complaint description in exactly 2 sentences.
- Be specific about the issue and its direct impact on citizens
- Sound like an official municipal complaint simple factual urgent
- Do NOT add greetings bullet points headings or extra explanation
- Return ONLY the 2 sentence description nothing else`;

  const response = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 150 },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || "API error");
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
}
