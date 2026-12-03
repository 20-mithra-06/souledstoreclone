import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// Service-role client: bypasses RLS. Only used server-side after the
// request has been authenticated and authorised by middleware.
export const adminDb = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Verifies a user's access token. Returns the Supabase user or null.
export async function getUserFromToken(token) {
  const { data, error } = await adminDb.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}
