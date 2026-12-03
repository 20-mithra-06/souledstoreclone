import { adminDb, getUserFromToken } from '../config/supabase.js';
import { HttpError } from '../utils/httpError.js';

// Requires a valid Supabase access token: "Authorization: Bearer <token>"
export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new HttpError(401, 'Sign in required.');

    const user = await getUserFromToken(token);
    if (!user) throw new HttpError(401, 'Your session has expired. Please sign in again.');

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

// Requires the signed-in user to have role = 'admin' in profiles.
export async function requireAdmin(req, _res, next) {
  try {
    if (!req.user) throw new HttpError(401, 'Sign in required.');
    const { data, error } = await adminDb
      .from('profiles')
      .select('role')
      .eq('id', req.user.id)
      .single();
    if (error) throw error;
    if (data?.role !== 'admin') throw new HttpError(403, 'Admin access only.');
    next();
  } catch (err) {
    next(err);
  }
}
