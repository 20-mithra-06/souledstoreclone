import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

// xAI Grok API (OpenAI-compatible chat completions endpoint).
const URL = 'https://api.x.ai/v1/chat/completions';

// Calls Grok and returns the text of the first reply.
// Throws a 503 HttpError when the key is missing, so the frontend can show a clear message.
export async function askGrok({ system, prompt }) {
  if (!env.xaiApiKey) {
    throw new HttpError(503, 'AI is not configured. Add XAI_API_KEY to backend/.env.');
  }

  const res = await fetch(URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.xaiApiKey}`,
    },
    body: JSON.stringify({
      model: env.xaiModel,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 800,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new HttpError(502, 'The AI service could not respond. Please try again.', detail.slice(0, 300));
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim() || '';
  if (!text) throw new HttpError(502, 'The AI returned an empty answer. Please rephrase and try again.');
  return text;
}