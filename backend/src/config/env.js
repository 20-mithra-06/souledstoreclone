import 'dotenv/config';

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.warn(`[config] Missing environment variables: ${missing.join(', ')}. Copy backend/.env.example to backend/.env.`);
}

export const env = {
  port: Number(process.env.PORT || 5000),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  tryonApiUrl: process.env.TRYON_API_URL || '',
  tryonApiKey: process.env.TRYON_API_KEY || '',
  shippingFee: Number(process.env.SHIPPING_FEE || 99),
  freeShippingAbove: Number(process.env.FREE_SHIPPING_ABOVE || 2999),
};
