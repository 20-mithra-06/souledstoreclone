import { adminDb } from '../config/supabase.js';
import { env } from '../config/env.js';
import { HttpError, requireFields } from '../utils/httpError.js';

// ---------- Cart ----------

async function ensureCart(userId) {
  const { data, error } = await adminDb.from('carts').select('id').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  if (data) return data.id;
  const created = await adminDb.from('carts').insert({ user_id: userId }).select('id').single();
  if (created.error) throw created.error;
  return created.data.id;
}

// Returns cart lines with live product data and the current subtotal.
async function loadCart(userId) {
  const cartId = await ensureCart(userId);
  const { data, error } = await adminDb
    .from('cart_items')
    .select('id, quantity, product_variants(id, size, color, color_hex, stock, products(id, name, slug, price, product_images(image_url, is_primary)))')
    .eq('cart_id', cartId);
  if (error) throw error;

  const items = (data || []).map((row) => {
    const v = row.product_variants;
    const p = v?.products;
    const image = p?.product_images?.find((i) => i.is_primary)?.image_url || p?.product_images?.[0]?.image_url || null;
    return {
      id: row.id,
      quantity: row.quantity,
      variantId: v?.id,
      size: v?.size,
      color: v?.color,
      stock: v?.stock ?? 0,
      productId: p?.id,
      name: p?.name,
      slug: p?.slug,
      price: Number(p?.price || 0),
      image,
      lineTotal: Number(p?.price || 0) * row.quantity,
    };
  });
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const shipping = subtotal === 0 || subtotal >= env.freeShippingAbove ? 0 : env.shippingFee;
  return { items, subtotal, shipping, total: subtotal + shipping };
}

export async function getCart(req, res) {
  res.json({ data: await loadCart(req.user.id) });
}

// POST /api/cart { variantId, quantity }
export async function addToCart(req, res) {
  requireFields(req.body, ['variantId']);
  const quantity = Math.min(20, Math.max(1, Number(req.body.quantity) || 1));
  const cartId = await ensureCart(req.user.id);

  const { data: variant, error: vErr } = await adminDb
    .from('product_variants').select('id, stock').eq('id', req.body.variantId).maybeSingle();
  if (vErr) throw vErr;
  if (!variant) throw new HttpError(404, 'That size or colour is not available.');

  const { data: existing } = await adminDb
    .from('cart_items').select('id, quantity').eq('cart_id', cartId).eq('variant_id', variant.id).maybeSingle();
  const newQty = (existing?.quantity || 0) + quantity;
  if (newQty > variant.stock) throw new HttpError(409, `Only ${variant.stock} left in stock.`);

  const write = existing
    ? adminDb.from('cart_items').update({ quantity: newQty }).eq('id', existing.id)
    : adminDb.from('cart_items').insert({ cart_id: cartId, variant_id: variant.id, quantity: newQty });
  const { error } = await write;
  if (error) throw error;

  res.status(201).json({ data: await loadCart(req.user.id) });
}

// PATCH /api/cart/items/:id { quantity }
export async function updateCartItem(req, res) {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    throw new HttpError(400, 'Quantity must be between 1 and 20.');
  }
  const cartId = await ensureCart(req.user.id);
  const { data: item } = await adminDb
    .from('cart_items').select('id, variant_id, product_variants(stock)').eq('id', req.params.id).eq('cart_id', cartId).maybeSingle();
  if (!item) throw new HttpError(404, 'Cart item not found.');
  if (quantity > item.product_variants.stock) throw new HttpError(409, `Only ${item.product_variants.stock} left in stock.`);

  const { error } = await adminDb.from('cart_items').update({ quantity }).eq('id', item.id);
  if (error) throw error;
  res.json({ data: await loadCart(req.user.id) });
}

// DELETE /api/cart/items/:id
export async function removeCartItem(req, res) {
  const cartId = await ensureCart(req.user.id);
  const { error } = await adminDb.from('cart_items').delete().eq('id', req.params.id).eq('cart_id', cartId);
  if (error) throw error;
  res.json({ data: await loadCart(req.user.id) });
}

// ---------- Wishlist ----------

async function ensureWishlist(userId) {
  const { data } = await adminDb.from('wishlists').select('id').eq('user_id', userId).maybeSingle();
  if (data) return data.id;
  const created = await adminDb.from('wishlists').insert({ user_id: userId }).select('id').single();
  if (created.error) throw created.error;
  return created.data.id;
}

async function loadWishlist(userId) {
  const wishlistId = await ensureWishlist(userId);
  const { data, error } = await adminDb
    .from('wishlist_items')
    .select('id, products(id, name, slug, price, product_images(image_url, is_primary))')
    .eq('wishlist_id', wishlistId);
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.id,
    productId: row.products?.id,
    name: row.products?.name,
    slug: row.products?.slug,
    price: Number(row.products?.price || 0),
    image: row.products?.product_images?.find((i) => i.is_primary)?.image_url || row.products?.product_images?.[0]?.image_url || null,
  }));
}

export async function getWishlist(req, res) {
  res.json({ data: await loadWishlist(req.user.id) });
}

// POST /api/wishlist { productId }
export async function addToWishlist(req, res) {
  requireFields(req.body, ['productId']);
  const wishlistId = await ensureWishlist(req.user.id);
  const { error } = await adminDb
    .from('wishlist_items').upsert({ wishlist_id: wishlistId, product_id: req.body.productId }, { onConflict: 'wishlist_id,product_id' });
  if (error) throw error;
  res.status(201).json({ data: await loadWishlist(req.user.id) });
}

// DELETE /api/wishlist/:productId
export async function removeFromWishlist(req, res) {
  const wishlistId = await ensureWishlist(req.user.id);
  const { error } = await adminDb
    .from('wishlist_items').delete().eq('wishlist_id', wishlistId).eq('product_id', req.params.productId);
  if (error) throw error;
  res.json({ data: await loadWishlist(req.user.id) });
}

// ---------- Checkout and orders ----------

// POST /api/orders { address: {fullName, phone, line1, line2?, city, state, postalCode} }
// Cash on delivery only for now. Validates stock, writes the order, decrements inventory, clears the cart.
export async function placeOrder(req, res) {
  const address = req.body?.address;
  requireFields(address || {}, ['fullName', 'phone', 'line1', 'city', 'state', 'postalCode']);

  const cart = await loadCart(req.user.id);
  if (!cart.items.length) throw new HttpError(400, 'Your cart is empty.');
  for (const item of cart.items) {
    if (item.quantity > item.stock) {
      throw new HttpError(409, `"${item.name}" (${item.size}, ${item.color}) only has ${item.stock} left.`);
    }
  }

  const orderNumber = `SS${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  const { data: order, error: oErr } = await adminDb.from('orders').insert({
    user_id: req.user.id,
    order_number: orderNumber,
    status: 'placed',
    subtotal: cart.subtotal,
    shipping_fee: cart.shipping,
    total: cart.total,
    shipping_address: address,
  }).select('id, order_number, total').single();
  if (oErr) throw oErr;

  const { error: iErr } = await adminDb.from('order_items').insert(cart.items.map((i) => ({
    order_id: order.id,
    product_id: i.productId,
    variant_id: i.variantId,
    product_name: i.name,
    size: i.size,
    color: i.color,
    unit_price: i.price,
    quantity: i.quantity,
  })));
  if (iErr) throw iErr;

  await adminDb.from('payments').insert({ order_id: order.id, method: 'cod', status: 'pending', amount: cart.total });

  for (const item of cart.items) {
    await adminDb.from('product_variants').update({ stock: item.stock - item.quantity }).eq('id', item.variantId);
  }
  const cartId = await ensureCart(req.user.id);
  await adminDb.from('cart_items').delete().eq('cart_id', cartId);

  res.status(201).json({ data: order });
}

// GET /api/orders
export async function listOrders(req, res) {
  const { data, error } = await adminDb
    .from('orders')
    .select('id, order_number, status, total, created_at, order_items(id)')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  res.json({ data });
}

// GET /api/orders/:id
export async function getOrder(req, res) {
  const { data, error } = await adminDb
    .from('orders')
    .select('*, order_items(*), payments(method, status, amount)')
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Order not found.');
  res.json({ data });
}
