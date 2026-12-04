import { adminDb } from '../config/supabase.js';
import { cleanString, requireFields } from '../utils/httpError.js';

// GET /api/addresses
export async function listAddresses(req, res) {
  const { data, error } = await adminDb
    .from('addresses')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  res.json({ data });
}

// POST /api/addresses
export async function createAddress(req, res) {
  requireFields(req.body || {}, ['fullName', 'phone', 'line1', 'city', 'state', 'postalCode']);
  const b = req.body;
  const { data, error } = await adminDb.from('addresses').insert({
    user_id: req.user.id,
    full_name: cleanString(b.fullName, 120),
    phone: cleanString(b.phone, 20),
    line1: cleanString(b.line1, 200),
    line2: cleanString(b.line2, 200) || null,
    city: cleanString(b.city, 80),
    state: cleanString(b.state, 80),
    postal_code: cleanString(b.postalCode, 10),
    country: 'IN',
  }).select('*').single();
  if (error) throw error;
  res.status(201).json({ data });
}

// DELETE /api/addresses/:id
export async function deleteAddress(req, res) {
  const { error } = await adminDb
    .from('addresses')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id);
  if (error) throw error;
  res.status(204).end();
}