import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, formatINR } from '../services/api.js';
import { useShop } from '../context/ShopContext.jsx';

const EMPTY = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '' };

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, refresh } = useShop();
  const [address, setAddress] = useState(EMPTY);
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/addresses').then((r) => setSaved(r.data)).catch(() => {});
  }, []);

  const set = (k) => (e) => setAddress({ ...address, [k]: e.target.value });

  function useSaved(id) {
    const a = saved.find((s) => s.id === id);
    if (!a) return;
    setAddress({
      fullName: a.full_name,
      phone: a.phone,
      line1: a.line1,
      line2: a.line2 || '',
      city: a.city,
      state: a.state,
      postalCode: a.postal_code,
    });
  }

  async function placeOrder(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api('/orders', { method: 'POST', body: { address } });
      await refresh();
      navigate(`/orders/${res.data.id}`, { state: { placed: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!cart.items.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="section-title">Nothing to check out</h1>
        <Link to="/shop" className="btn-solid mt-8 inline-flex">Shop now</Link>
      </div>
    );
  }

  const fields = [
    ['fullName', 'Full name'], ['phone', 'Phone'], ['line1', 'Address line 1'], ['line2', 'Address line 2 (optional)'],
    ['city', 'City'], ['state', 'State'], ['postalCode', 'PIN code'],
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 grid lg:grid-cols-[1fr_360px] gap-10">
      <form onSubmit={placeOrder} className="space-y-6">
        <h1 className="section-title">Checkout</h1>

        {saved.length > 0 && (
          <div>
            <label htmlFor="saved" className="font-mono text-xs uppercase tracking-widest text-ash">Use a saved address</label>
            <select id="saved" className="field mt-2" defaultValue="" onChange={(e) => useSaved(e.target.value)}>
              <option value="" disabled>Choose an address</option>
              {saved.map((a) => (
                <option key={a.id} value={a.id}>{a.full_name}, {a.line1}, {a.city}</option>
              ))}
            </select>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {fields.map(([k, label]) => (
            <div key={k} className={k === 'line1' || k === 'line2' ? 'md:col-span-2' : ''}>
              <label htmlFor={k} className="font-mono text-xs uppercase tracking-widest text-ash">{label}</label>
              <input id={k} required={k !== 'line2'} className="field mt-2" value={address[k]} onChange={set(k)} />
            </div>
          ))}
        </div>

        <div className="glass p-5 text-sm">
          <p className="font-mono text-xs uppercase tracking-widest text-ash mb-2">Payment</p>
          Cash on delivery. Online payment will be added later.
        </div>
        {error && <p className="text-red-300 text-sm">{error}</p>}
        <button disabled={busy} className="btn-solid w-full disabled:opacity-50">
          {busy ? 'Placing order…' : `Place order · ${formatINR(cart.total)}`}
        </button>
      </form>

      <aside className="glass p-6 h-fit space-y-3">
        <h2 className="font-display text-xl uppercase">Your order</h2>
        {cart.items.map((i) => (
          <div key={i.id} className="flex justify-between text-sm gap-3">
            <span className="text-ash truncate">{i.name} × {i.quantity}</span>
            <span>{formatINR(i.lineTotal)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-white/10 pt-3"><span>Total</span><span>{formatINR(cart.total)}</span></div>
      </aside>
    </div>
  );
}