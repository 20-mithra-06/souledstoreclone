import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// Calls the Gemini API and returns the text of the first candidate.
// Throws a 503 HttpError when the key is missing, so the frontend can show a clear message.
export async function askGemini({ system, prompt }) {
  if (!env.geminiApiKey) {
    throw new HttpError(503, 'AI is not configured. Add GEMINI_API_KEY to backend/.env.');
  }

  const res = await fetch(`${BASE}/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 800 },
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new HttpError(502, 'The AI service could not respond. Please try again.', detail.slice(0, 300));
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  if (!text) throw new HttpError(502, 'The AI returned an empty answer. Please rephrase and try again.');
  return text.trim();
}
