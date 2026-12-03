import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { formatINR } from '../services/api.js';

export default function Cart() {
  const { cart, updateQty, removeFromCart } = useShop();
  const [error, setError] = useState('');

  async function change(fn) {
    try { setError(''); await fn(); } catch (e) { setError(e.message); }
  }

  if (!cart.items.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="section-title">Your bag is empty</h1>
        <p className="text-ash mt-3">Find something you love in the collection.</p>
        <Link to="/shop" className="btn-solid mt-8 inline-flex">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_360px] gap-10">
      <div>
        <h1 className="section-title mb-8">Bag</h1>
        {error && <p className="text-red-300 text-sm mb-4">{error}</p>}
        <ul className="divide-y divide-white/10">
          {cart.items.map((item) => (
            <li key={item.id} className="py-6 flex gap-5">
              <div className="w-24 h-32 bg-charcoal shrink-0"><ProductImage src={item.image} alt={item.name} /></div>
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between gap-4">
                  <Link to={`/product/${item.slug}`} className="uppercase tracking-wide">{item.name}</Link>
                  <span>{formatINR(item.lineTotal)}</span>
                </div>
                <p className="text-ash text-sm mt-1">{item.size} · {item.color}</p>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <label className="sr-only" htmlFor={`qty-${item.id}`}>Quantity</label>
                  <select id={`qty-${item.id}`} className="field w-24 py-2" value={item.quantity}
                    onChange={(e) => change(() => updateQty(item.id, Number(e.target.value)))}>
                    {Array.from({ length: Math.min(20, Math.max(item.stock, item.quantity)) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <button onClick={() => change(() => removeFromCart(item.id))} className="text-ash hover:text-white flex items-center gap-2 text-sm">
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="glass p-6 h-fit space-y-4">
        <h2 className="font-display text-xl uppercase">Summary</h2>
        <div className="flex justify-between text-sm"><span className="text-ash">Subtotal</span><span>{formatINR(cart.subtotal)}</span></div>
        <div className="flex justify-between text-sm"><span className="text-ash">Shipping</span><span>{cart.shipping ? formatINR(cart.shipping) : 'Free'}</span></div>
        <div className="flex justify-between text-lg border-t border-white/10 pt-4"><span>Total</span><span>{formatINR(cart.total)}</span></div>
        <Link to="/checkout" className="btn-solid w-full">Checkout</Link>
      </aside>
    </div>
  );
}
