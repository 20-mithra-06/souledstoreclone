import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatINR } from '../services/api.js';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/orders').then((r) => setOrders(r.data)).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="p-16 text-center text-red-300">{error}</div>;
  if (!orders) return <div className="p-16 text-center text-ash">Loading orders…</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-10">
      <h1 className="section-title mb-8">Your orders</h1>
      {orders.length === 0 && <p className="text-ash">No orders yet. <Link to="/shop" className="underline">Start shopping</Link>.</p>}
      <ul className="divide-y divide-white/10">
        {orders.map((o) => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`} className="flex justify-between items-center py-5 hover:text-white text-ash">
              <div>
                <p className="font-mono text-sm text-white">{o.order_number}</p>
                <p className="text-xs mt-1">{new Date(o.created_at).toLocaleDateString('en-IN')} · {o.order_items?.length || 0} item(s)</p>
              </div>
              <div className="text-right">
                <p className="text-white">{formatINR(o.total)}</p>
                <p className="text-xs uppercase tracking-widest mt-1">{o.status}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
