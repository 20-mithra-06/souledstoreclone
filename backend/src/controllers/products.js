import { adminDb } from '../config/supabase.js';
import { HttpError, cleanString } from '../utils/httpError.js';

const SORTS = {
  newest: ['created_at', false],
  price_asc: ['price', true],
  price_desc: ['price', false],
  name: ['name', true],
};

// GET /api/products?gender=&category=&q=&min=&max=&sort=&page=&limit=
export async function listProducts(req, res) {
  const { gender, category, q, min, max, sort = 'newest' } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 24));
  const [sortCol, asc] = SORTS[sort] || SORTS.newest;

  let query = adminDb
    .from('products')
    .select(`id, name, slug, price, compare_at_price, gender, is_new, is_best_seller, brand, categories${category ? '!inner' : ''}(name, slug), product_images(image_url, is_primary), product_variants(color, color_hex, size, stock)`, { count: 'exact' })
    .eq('is_active', true)
    .order(sortCol, { ascending: asc })
    .range((page - 1) * limit, page * limit - 1);

  if (gender) query = query.eq('gender', gender);
  if (category) query = query.eq('categories.slug', category);
  if (q) query = query.ilike('name', `%${cleanString(q, 80)}%`);
  if (min) query = query.gte('price', Number(min));
  if (max) query = query.lte('price', Number(max));

  const { data, error, count } = await query;
  if (error) throw error;
  res.json({ data, page, limit, total: count });
}

// GET /api/products/:slug
export async function getProduct(req, res) {
  const { data, error } = await adminDb
    .from('products')
    .select('*, categories(name, slug), product_images(id, image_url, alt_text, sort_order, is_primary), product_variants(id, size, color, color_hex, sku, stock)')
    .eq('slug', req.params.slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Product not found.');
  res.json({ data });
}

// GET /api/categories
export async function listCategories(_req, res) {
  const { data, error } = await adminDb.from('categories').select('*').order('name');
  if (error) throw error;
  res.json({ data });
}

// GET /api/products/recommendations?gender=&style=&color=&budget=
export async function recommendations(req, res) {
  const { gender, budget } = req.query;
  let query = adminDb
    .from('products')
    .select('id, name, slug, price, gender, is_best_seller, product_images(image_url, is_primary)')
    .eq('is_active', true)
    .limit(8);
  if (gender) query = query.eq('gender', gender);
  if (budget) query = query.lte('price', Number(budget));
  const { data, error } = await query.order('is_best_seller', { ascending: false });
  if (error) throw error;
  res.json({ data });
}
