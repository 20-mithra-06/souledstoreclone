import { useEffect, useState } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import { api, formatINR } from '../services/api.js';

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/orders/${id}`).then((r) => setOrder(r.data)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="p-16 text-center text-red-300">{error}</div>;
  if (!order) return <div className="p-16 text-center text-ash">Loading…</div>;

  const stepIndex = order.status === 'cancelled' ? -1 : STEPS.indexOf(order.status);
  const addr = order.shipping_address || {};

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10 space-y-8">
      {location.state?.placed && <div className="glass p-4 text-sm">Thank you. Your order is placed.</div>}
      <div>
        <Link to="/orders" className="font-mono text-xs uppercase tracking-widest text-ash hover:text-white">← Orders</Link>
        <h1 className="section-title mt-3">{order.order_number}</h1>
      </div>

      <ol className="grid grid-cols-4 gap-2 font-mono text-[10px] uppercase tracking-widest">
        {STEPS.map((s, i) => (
          <li key={s} className={`border-t-2 pt-2 ${i <= stepIndex ? 'border-white text-white' : 'border-white/15 text-ash'}`}>{s}</li>
        ))}
      </ol>
      {order.status === 'cancelled' && <p className="text-red-300">This order was cancelled.</p>}

      <div className="glass p-6 space-y-4">
        {order.order_items.map((i) => (
          <div key={i.id} className="flex justify-between text-sm">
            <span>{i.product_name} <span className="text-ash">· {i.size} · {i.color} × {i.quantity}</span></span>
            <span>{formatINR(i.unit_price * i.quantity)}</span>
          </div>
        ))}
        <div className="border-t border-white/10 pt-4 flex justify-between"><span>Total</span><span>{formatINR(order.total)}</span></div>
        <p className="text-ash text-sm">Payment: {order.payments?.[0]?.method?.toUpperCase()} · {order.payments?.[0]?.status}</p>
      </div>

      <div className="text-sm text-ash">
        <p className="font-mono text-xs uppercase tracking-widest mb-2">Shipping to</p>
        <p>{addr.fullName}, {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} {addr.postalCode}</p>
      </div>
    </div>
  );
}
