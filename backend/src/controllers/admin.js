import { adminDb } from '../config/supabase.js';
import { HttpError, cleanString, requireFields } from '../utils/httpError.js';

const ORDER_STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];

// GET /api/admin/stats
export async function stats(_req, res) {
  const [products, users, orders, revenue] = await Promise.all([
    adminDb.from('products').select('id', { count: 'exact', head: true }),
    adminDb.from('profiles').select('id', { count: 'exact', head: true }),
    adminDb.from('orders').select('id', { count: 'exact', head: true }),
    adminDb.from('orders').select('total, created_at').neq('status', 'cancelled').order('created_at', { ascending: false }).limit(500),
  ]);
  for (const r of [products, users, orders, revenue]) if (r.error) throw r.error;

  const sales = {};
  for (const o of revenue.data) {
    const day = o.created_at.slice(0, 10);
    sales[day] = (sales[day] || 0) + Number(o.total);
  }
  res.json({
    data: {
      totalProducts: products.count,
      totalUsers: users.count,
      totalOrders: orders.count,
      salesByDay: Object.entries(sales).map(([day, total]) => ({ day, total })).sort((a, b) => a.day.localeCompare(b.day)),
    },
  });
}

// Products
export async function createProduct(req, res) {
  requireFields(req.body, ['name', 'price', 'categoryId']);
  const body = req.body;
  const slug = cleanString(body.slug, 120) || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const { data, error } = await adminDb.from('products').insert({
    category_id: body.categoryId,
    name: cleanString(body.name, 160),
    slug,
    description: cleanString(body.description, 2000),
    price: Number(body.price),
    compare_at_price: body.compareAtPrice ? Number(body.compareAtPrice) : null,
    gender: body.gender || 'unisex',
    fabric: cleanString(body.fabric, 120),
    is_new: !!body.isNew,
    is_best_seller: !!body.isBestSeller,
    is_active: body.isActive !== false,
    stock_total: 0,
  }).select('*').single();
  if (error) throw error;
  res.status(201).json({ data });
}

export async function updateProduct(req, res) {
  const allowed = ['name', 'description', 'price', 'compare_at_price', 'gender', 'fabric', 'is_new', 'is_best_seller', 'is_active', 'category_id'];
  const map = { categoryId: 'category_id', compareAtPrice: 'compare_at_price', isNew: 'is_new', isBestSeller: 'is_best_seller', isActive: 'is_active' };
  const update = {};
  for (const [k, v] of Object.entries(req.body || {})) {
    const col = map[k] || k;
    if (allowed.includes(col)) update[col] = v;
  }
  if (!Object.keys(update).length) throw new HttpError(400, 'Nothing to update.');
  const { data, error } = await adminDb.from('products').update(update).eq('id', req.params.id).select('*').maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Product not found.');
  res.json({ data });
}

// Deleting a product cascades to images, variants and wishlist rows.
export async function deleteProduct(req, res) {
  const { error } = await adminDb.from('products').delete().eq('id', req.params.id);
  if (error) throw error;
  res.status(204).end();
}

// Inventory: set stock for one size/colour variant.
export async function setVariantStock(req, res) {
  const stock = Number(req.body?.stock);
  if (!Number.isInteger(stock) || stock < 0) throw new HttpError(400, 'Stock must be a whole number, 0 or more.');
  const { data, error } = await adminDb.from('product_variants').update({ stock }).eq('id', req.params.id).select('*').maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Variant not found.');
  res.json({ data });
}

// Categories
export async function createCategory(req, res) {
  requireFields(req.body, ['name']);
  const name = cleanString(req.body.name, 80);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const { data, error } = await adminDb.from('categories').insert({
    name, slug, gender: req.body.gender || 'unisex', description: cleanString(req.body.description, 300),
  }).select('*').single();
  if (error) throw error;
  res.status(201).json({ data });
}

export async function deleteCategory(req, res) {
  const { error } = await adminDb.from('categories').delete().eq('id', req.params.id);
  if (error) throw error;
  res.status(204).end();
}

// Orders
export async function listAllOrders(_req, res) {
  const { data, error } = await adminDb
    .from('orders')
    .select('id, order_number, status, total, created_at, shipping_address, profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  res.json({ data });
}

export async function updateOrderStatus(req, res) {
  const status = req.body?.status;
  if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, `Status must be one of: ${ORDER_STATUSES.join(', ')}`);
  const { data, error } = await adminDb.from('orders').update({ status }).eq('id', req.params.id).select('id, status').maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Order not found.');
  res.json({ data });
}

// Reviews
export async function listAllReviews(_req, res) {
  const { data, error } = await adminDb
    .from('reviews')
    .select('id, rating, title, body, created_at, products(name), profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  res.json({ data });
}

export async function deleteReview(req, res) {
  const { error } = await adminDb.from('reviews').delete().eq('id', req.params.id);
  if (error) throw error;
  res.status(204).end();
}

// GET /api/admin/inventory: every size and colour with its stock, lowest first
export async function listInventory(_req, res) {
  const { data, error } = await adminDb
    .from('product_variants')
    .select('id, size, color, stock, products(name)')
    .order('stock', { ascending: true })
    .limit(500);
  if (error) throw error;
  res.json({ data });
}

// POST /api/admin/images { productId, fileName, contentType, data (base64 data URL) }
export async function uploadProductImage(req, res) {
  requireFields(req.body || {}, ['productId', 'data']);
  const { productId, fileName, contentType, data } = req.body;

  const type = contentType || 'image/jpeg';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) {
    throw new HttpError(400, 'Use a JPG, PNG or WebP image.');
  }
  const buffer = Buffer.from(String(data).replace(/^data:[^;]+;base64,/, ''), 'base64');
  if (buffer.length > 5 * 1024 * 1024) throw new HttpError(413, 'Image must be under 5 MB.');

  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const safeName = cleanString(fileName, 60).replace(/[^a-z0-9.-]/gi, '_') || 'photo';
  const path = `${productId}/${Date.now()}-${safeName}.${ext}`;

  const { error: upErr } = await adminDb.storage
    .from('product-images')
    .upload(path, buffer, { contentType: type, upsert: false });
  if (upErr) throw upErr;

  const { data: pub } = adminDb.storage.from('product-images').getPublicUrl(path);

  // The first photo for a product becomes its main photo
  const { count } = await adminDb
    .from('product_images').select('id', { count: 'exact', head: true }).eq('product_id', productId);

  const { data: row, error } = await adminDb.from('product_images').insert({
    product_id: productId,
    image_url: pub.publicUrl,
    alt_text: cleanString(fileName, 120),
    sort_order: count || 0,
    is_primary: (count || 0) === 0,
  }).select('*').single();
  if (error) throw error;

  res.status(201).json({ data: row });
}