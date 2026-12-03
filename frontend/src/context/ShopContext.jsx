import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

// Holds the signed-in user's cart and wishlist, loaded from the backend.
const ShopContext = createContext(null);

const EMPTY_CART = { items: [], subtotal: 0, shipping: 0, total: 0 };

export function ShopProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [wishlist, setWishlist] = useState([]);
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    if (!user) { setCart(EMPTY_CART); setWishlist([]); return; }
    try {
      const [c, w] = await Promise.all([api('/cart'), api('/wishlist')]);
      setCart(c.data);
      setWishlist(w.data);
    } catch (e) {
      setMessage(e.message);
    }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const notify = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 2500);
  };

  const value = {
    cart,
    wishlist,
    message,
    wishlistIds: new Set(wishlist.map((w) => w.productId)),
    async addToCart(variantId, quantity = 1) {
      const res = await api('/cart', { method: 'POST', body: { variantId, quantity } });
      setCart(res.data);
      notify('Added to bag');
    },
    async updateQty(itemId, quantity) {
      const res = await api(`/cart/items/${itemId}`, { method: 'PATCH', body: { quantity } });
      setCart(res.data);
    },
    async removeFromCart(itemId) {
      const res = await api(`/cart/items/${itemId}`, { method: 'DELETE' });
      setCart(res.data);
    },
    async toggleWishlist(productId) {
      if (value.wishlistIds.has(productId)) {
        const res = await api(`/wishlist/${productId}`, { method: 'DELETE' });
        setWishlist(res.data);
      } else {
        const res = await api('/wishlist', { method: 'POST', body: { productId } });
        setWishlist(res.data);
        notify('Saved to wishlist');
      }
    },
    refresh,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
