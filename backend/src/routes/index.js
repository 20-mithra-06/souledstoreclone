import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import * as products from '../controllers/products.js';
import * as shopping from '../controllers/shopping.js';
import * as admin from '../controllers/admin.js';
import * as addresses from '../controllers/addresses.js';
import * as community from '../controllers/community.js';
import { adminDb } from '../config/supabase.js';
const router = Router();

// Passes async errors to the error handler so the server never crashes on a failed request.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Public catalogue
router.get('/categories', wrap(products.listCategories));
router.get('/products', wrap(products.listProducts));
router.get('/products/recommendations', wrap(products.recommendations));
router.get('/products/:slug', wrap(products.getProduct));
router.get('/products/:productId/reviews', wrap(community.listReviews));
router.post('/products/:productId/reviews', requireAuth, wrap(community.upsertReview));

// Profile
router.get('/me', requireAuth, wrap(async (req, res) => {
  const { data, error } = await adminDb.from('profiles').select('*').eq('id', req.user.id).maybeSingle();
  if (error) throw error;
  res.json({ data: { ...data, email: req.user.email } });
}));

router.patch('/me', requireAuth, wrap(async (req, res) => {
  // Address book
router.get('/addresses', requireAuth, wrap(addresses.listAddresses));
router.post('/addresses', requireAuth, wrap(addresses.createAddress));
router.delete('/addresses/:id', requireAuth, wrap(addresses.deleteAddress));
  const { full_name, phone } = req.body || {};
  const { data, error } = await adminDb.from('profiles')
    .update({ full_name: full_name ?? undefined, phone: phone ?? undefined })
    .eq('id', req.user.id).select('*').single();
  if (error) throw error;
  res.json({ data });
}));

// Cart
router.get('/cart', requireAuth, wrap(shopping.getCart));
router.post('/cart', requireAuth, wrap(shopping.addToCart));
router.patch('/cart/items/:id', requireAuth, wrap(shopping.updateCartItem));
router.delete('/cart/items/:id', requireAuth, wrap(shopping.removeCartItem));

// Wishlist
router.get('/wishlist', requireAuth, wrap(shopping.getWishlist));
router.post('/wishlist', requireAuth, wrap(shopping.addToWishlist));
router.delete('/wishlist/:productId', requireAuth, wrap(shopping.removeFromWishlist));

// Orders
router.get('/orders', requireAuth, wrap(shopping.listOrders));
router.post('/orders', requireAuth, wrap(shopping.placeOrder));
router.get('/orders/:id', requireAuth, wrap(shopping.getOrder));

// AI Dressing Studio
router.post('/ai/stylist', requireAuth, wrap(community.aiStylist));
router.post('/ai/outfits', requireAuth, wrap(community.aiOutfits));
router.post('/ai/chat', requireAuth, wrap(community.aiChat));
router.post('/ai/try-on', requireAuth, wrap(community.aiTryOn));

// Admin (every route requires a signed-in admin)
const adminOnly = [requireAuth, requireAdmin];
router.get('/admin/stats', adminOnly, wrap(admin.stats));
router.get('/admin/inventory', adminOnly, wrap(admin.listInventory));
router.post('/admin/products', adminOnly, wrap(admin.createProduct));
router.patch('/admin/products/:id', adminOnly, wrap(admin.updateProduct));
router.delete('/admin/products/:id', adminOnly, wrap(admin.deleteProduct));
router.patch('/admin/variants/:id/stock', adminOnly, wrap(admin.setVariantStock));
router.post('/admin/categories', adminOnly, wrap(admin.createCategory));
router.delete('/admin/categories/:id', adminOnly, wrap(admin.deleteCategory));
router.get('/admin/orders', adminOnly, wrap(admin.listAllOrders));
router.patch('/admin/orders/:id/status', adminOnly, wrap(admin.updateOrderStatus));
router.get('/admin/reviews', adminOnly, wrap(admin.listAllReviews));
router.delete('/admin/reviews/:id', adminOnly, wrap(admin.deleteReview));

export default router;
