import { adminDb } from '../config/supabase.js';
import { env } from '../config/env.js';
import { askGemini } from '../services/gemini.js';
import { HttpError, cleanString, requireFields } from '../utils/httpError.js';

// ---------- Reviews ----------

// GET /api/products/:productId/reviews
export async function listReviews(req, res) {
  const { data, error } = await adminDb
    .from('reviews')
    .select('id, rating, title, body, created_at, profiles(full_name)')
    .eq('product_id', req.params.productId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  const avg = data.length ? data.reduce((s, r) => s + r.rating, 0) / data.length : null;
  res.json({ data, average: avg ? Number(avg.toFixed(1)) : null, count: data.length });
}

// POST /api/products/:productId/reviews { rating, title, body }
export async function upsertReview(req, res) {
  requireFields(req.body, ['rating']);
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Rating must be 1 to 5.');
  const { data, error } = await adminDb.from('reviews').upsert({
    product_id: req.params.productId,
    user_id: req.user.id,
    rating,
    title: cleanString(req.body.title, 120),
    body: cleanString(req.body.body, 1000),
  }, { onConflict: 'product_id,user_id' }).select('*').single();
  if (error) throw error;
  res.status(201).json({ data });
}

// ---------- AI Dressing Studio ----------

const STYLIST_SYSTEM = `You are SoulStore's AI personal stylist. Recommend outfits using ONLY the catalogue items you are given.
Explain the styling choices briefly and warmly. Keep answers under 200 words. Refuse non-fashion topics politely.`;

// Pull a compact catalogue slice to ground the model in real products.
async function catalogueContext({ gender, budget, limit = 40 }) {
  let q = adminDb.from('products').select('name, slug, price, gender, categories(name)').eq('is_active', true).limit(limit);
  if (gender) q = q.in('gender', [gender, 'unisex']);
  if (budget) q = q.lte('price', Number(budget));
  const { data, error } = await q;
  if (error) throw error;
  return data.map((p) => `- ${p.name} (${p.categories?.name || 'General'}, ₹${p.price}, /products/${p.slug})`).join('\n');
}

// POST /api/ai/stylist { occasion, gender, styles[], colors[], budget }
export async function aiStylist(req, res) {
  const { occasion = 'everyday', gender, styles = [], colors = [], budget } = req.body || {};
  const catalogue = await catalogueContext({ gender, budget });
  const answer = await askGemini({
    system: STYLIST_SYSTEM,
    prompt: `Occasion: ${cleanString(occasion, 60)}
Preferred styles: ${[].concat(styles).slice(0, 5).join(', ') || 'any'}
Preferred colours: ${[].concat(colors).slice(0, 5).join(', ') || 'any'}
Budget: ${budget ? `up to ₹${Number(budget)}` : 'flexible'}

Available SoulStore products:
${catalogue}

Suggest one complete look (top, bottom, footwear, accessory) with product names from the list above and explain why it works.`,
  });
  res.json({ data: { answer } });
}

// POST /api/ai/outfits { occasion, gender, palette[] }
export async function aiOutfits(req, res) {
  const { occasion = 'casual', gender = 'men', palette = [] } = req.body || {};
  const catalogue = await catalogueContext({ gender });
  const answer = await askGemini({
    system: STYLIST_SYSTEM,
    prompt: `Create three outfit combinations for the occasion "${cleanString(occasion, 60)}".
Colour palette: ${[].concat(palette).slice(0, 5).join(', ') || 'open'}.
For each outfit list: Top, Bottom, Footwear, Accessories — each as a product name from this list:
${catalogue}`,
  });
  res.json({ data: { answer } });
}

// POST /api/ai/chat { conversationId?, message }
// Persists the exchange to ai_conversations / ai_messages for the signed-in user.
export async function aiChat(req, res) {
  requireFields(req.body, ['message']);
  const message = cleanString(req.body.message, 1000);

  let conversationId = req.body.conversationId;
  if (conversationId) {
    const { data } = await adminDb.from('ai_conversations').select('id').eq('id', conversationId).eq('user_id', req.user.id).maybeSingle();
    if (!data) throw new HttpError(404, 'Conversation not found.');
  } else {
    const { data, error } = await adminDb.from('ai_conversations')
      .insert({ user_id: req.user.id, feature: 'chatbot', title: message.slice(0, 60) }).select('id').single();
    if (error) throw error;
    conversationId = data.id;
  }

  const catalogue = await catalogueContext({ limit: 30 });
  const answer = await askGemini({
    system: `You are SoulStore's fashion assistant. Answer fashion questions, suggest products from the SoulStore catalogue below, and give occasion-based outfit advice. Decline unrelated topics briefly.\n\nCatalogue:\n${catalogue}`,
    prompt: message,
  });

  await adminDb.from('ai_messages').insert([
    { conversation_id: conversationId, role: 'user', content: message },
    { conversation_id: conversationId, role: 'assistant', content: answer },
  ]);

  res.json({ data: { conversationId, answer } });
}

// POST /api/ai/try-on  (multipart not used; accepts JSON with base64 images)
// { personImage, garmentImage, category }   category: upper_body | lower_body | full_body | dress
// Calls an external try-on provider. If none is configured, we say so instead of faking a result.
export async function aiTryOn(req, res) {
  requireFields(req.body, ['personImage', 'garmentImage']);
  if (!env.tryonApiUrl || !env.tryonApiKey) {
    throw new HttpError(503, 'Virtual try-on is not configured. Add TRYON_API_URL and TRYON_API_KEY to backend/.env.');
  }

  const category = ['upper_body', 'lower_body', 'full_body', 'dress'].includes(req.body.category) ? req.body.category : 'upper_body';
  const res2 = await fetch(env.tryonApiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.tryonApiKey}` },
    body: JSON.stringify({ person_image: req.body.personImage, garment_image: req.body.garmentImage, category }),
  });

  if (!res2.ok) {
    throw new HttpError(502, 'The try-on service could not generate a preview. Try a clearer photo of you and the garment.');
  }
  const data = await res2.json();
  if (!data?.result_image) throw new HttpError(502, 'The try-on service returned no image.');
  res.json({ data: { resultImage: data.result_image } });
}
