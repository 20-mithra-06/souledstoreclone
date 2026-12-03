import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import * as products from '../controllers/products.js';
import * as shopping from '../controllers/shopping.js';
import * as admin from '../controllers/admin.js';
import * as community from '../controllers/community.js';
import { adminDb } from '../config/supabase.js';

const router = Router();

// Public catalogue
router.get('/categories', products.listCategories);
router.get('/products', products.listProducts);
router.get('/products/recommendations', products.recommendations);
router.get('/products/:slug', products.getProduct);
router.get('/products/:productId/reviews', community.listReviews);
router.post('/products/:productId/reviews', requireAuth, community.upsertReview);

// Profile
router.get('/me', requireAuth, async (req, res, next) => {
  const { data, error } = await adminDb.from('profiles').select('*').eq('id', req.user.id).maybeSingle();
  if (error) return next(error);
  res.json({ data: { ...data, email: req.user.email } });
});

router.patch('/me', requireAuth, async (req, res, next) => {
  const { full_name, phone } = req.body || {};
  const { data, error } = await adminDb.from('profiles')
    .update({ full_name: full_name ?? undefined, phone: phone ?? undefined })
    .eq('id', req.user.id).select('*').single();
  if (error) return next(error);
  res.json({ data });
});

// Cart
router.get('/cart', requireAuth, shopping.getCart);
router.post('/cart', requireAuth, shopping.addToCart);
router.patch('/cart/items/:id', requireAuth, shopping.updateCartItem);
router.delete('/cart/items/:id', requireAuth, shopping.removeCartItem);

// Wishlist
router.get('/wishlist', requireAuth, shopping.getWishlist);
router.post('/wishlist', requireAuth, shopping.addToWishlist);
router.delete('/wishlist/:productId', requireAuth, shopping.removeFromWishlist);

// Orders
router.get('/orders', requireAuth, shopping.listOrders);
router.post('/orders', requireAuth, shopping.placeOrder);
router.get('/orders/:id', requireAuth, shopping.getOrder);

// AI Dressing Studio
router.post('/ai/stylist', requireAuth, community.aiStylist);
router.post('/ai/outfits', requireAuth, community.aiOutfits);
router.post('/ai/chat', requireAuth, community.aiChat);
router.post('/ai/try-on', requireAuth, community.aiTryOn);

// Admin (every route requires a signed-in admin)
const adminOnly = [requireAuth, requireAdmin];
router.get('/admin/stats', adminOnly, admin.stats);
router.post('/admin/products', adminOnly, admin.createProduct);
router.patch('/admin/products/:id', adminOnly, admin.updateProduct);
router.delete('/admin/products/:id', adminOnly, admin.deleteProduct);
router.patch('/admin/variants/:id/stock', adminOnly, admin.setVariantStock);
router.post('/admin/categories', adminOnly, admin.createCategory);
router.delete('/admin/categories/:id', adminOnly, admin.deleteCategory);
router.get('/admin/orders', adminOnly, admin.listAllOrders);
router.patch('/admin/orders/:id/status', adminOnly, admin.updateOrderStatus);
router.get('/admin/reviews', adminOnly, admin.listAllReviews);
router.delete('/admin/reviews/:id', adminOnly, admin.deleteReview);

export default router;
