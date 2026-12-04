import { useEffect, useState } from 'react';
import { api, formatINR } from '../services/api.js';

const STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];

// Admin dashboard. Every call is re-checked by the backend (requireAdmin) and by database policies.
export default function Admin() {
  const [tab, setTab] = useState('overview');
 const tabs = ['overview', 'products', 'inventory', 'photos', 'orders', 'reviews'];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <h1 className="section-title mb-6">Admin</h1>
      <nav className="flex gap-2 mb-8 font-mono text-xs uppercase tracking-widest">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 border ${tab === t ? 'bg-white text-black border-white' : 'border-white/20 text-ash'}`}>{t}</button>
        ))}
      </nav>
      {tab === 'overview' && <Overview />}
      {tab === 'products' && <Products />}
      {tab === 'orders' && <Orders />}
      {tab === 'reviews' && <Reviews />}
      {tab === 'inventory' && <Inventory />}
      {tab === 'photos' && <Photos />}
    </div>
  );
}

function ErrorLine({ msg }) {
  return msg ? <p className="text-red-300 text-sm mb-4">{msg}</p> : null;
}

function Overview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/admin/stats').then((r) => setStats(r.data)).catch((e) => setError(e.message)); }, []);
  if (error) return <ErrorLine msg={error} />;
  if (!stats) return <p className="text-ash">Loading…</p>;
  const max = Math.max(1, ...stats.salesByDay.map((d) => d.total));
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-4">
        {[['Products', stats.totalProducts], ['Users', stats.totalUsers], ['Orders', stats.totalOrders]].map(([l, v]) => (
          <div key={l} className="glass p-6"><p className="font-mono text-xs uppercase text-ash">{l}</p><p className="font-display text-4xl mt-2">{v}</p></div>
        ))}
      </div>
      <div className="glass p-6">
        <p className="font-mono text-xs uppercase text-ash mb-4">Sales by day</p>
        {stats.salesByDay.length === 0 && <p className="text-ash text-sm">No sales yet.</p>}
        <div className="flex items-end gap-2 h-40">
          {stats.salesByDay.map((d) => (
            <div key={d.day} className="flex-1 bg-white/80" style={{ height: `${(d.total / max) * 100}%` }} title={`${d.day}: ${formatINR(d.total)}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', price: '', categoryId: '', gender: 'men', description: '' });

  const load = () => api('/products?limit=60').then((r) => setProducts(r.data)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
    api('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api('/admin/products', { method: 'POST', body: { ...form, price: Number(form.price) } });
      setForm({ name: '', price: '', categoryId: '', gender: 'men', description: '' });
      load();
    } catch (err) { setError(err.message); }
  }

  async function remove(id) {
    if (!confirm('Delete this product? This also removes its variants and images.')) return;
    try { await api(`/admin/products/${id}`, { method: 'DELETE' }); load(); } catch (err) { setError(err.message); }
  }

  async function setStock(variantId, stock) {
    try { await api(`/admin/variants/${variantId}/stock`, { method: 'PATCH', body: { stock: Number(stock) } }); } catch (err) { setError(err.message); }
  }

  return (
    <div className="space-y-8">
      <ErrorLine msg={error} />
      <form onSubmit={create} className="glass p-6 grid md:grid-cols-5 gap-3">
        <input required className="field md:col-span-2" placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required type="number" min="0" className="field" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <select required className="field" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
          <option value="">Category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="field" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
          <option value="men">Men</option><option value="women">Women</option><option value="unisex">Unisex</option><option value="footwear">Footwear</option><option value="accessories">Accessories</option>
        </select>
        <button className="btn-solid md:col-span-5">Add product</button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left font-mono text-xs uppercase text-ash">
            <tr><th className="py-3">Name</th><th>Gender</th><th>Price</th><th>Variants (stock)</th><th /></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-white/10 align-top">
                <td className="py-3">{p.name}</td>
                <td className="text-ash">{p.gender}</td>
                <td>{formatINR(p.price)}</td>
                <td className="text-ash text-xs">{p.product_variants?.length || 0} variants · {p.product_variants?.reduce((s, v) => s + v.stock, 0) || 0} units</td>
                <td className="text-right"><button onClick={() => remove(p.id)} className="text-red-300 text-xs underline">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-ash text-xs">Inventory: use the stock endpoint <code>PATCH /api/admin/variants/:id/stock</code> or add a per-variant editor here as you extend the admin panel.</p>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/admin/orders').then((r) => setOrders(r.data)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function setStatus(id, status) {
    try { await api(`/admin/orders/${id}/status`, { method: 'PATCH', body: { status } }); load(); } catch (e) { setError(e.message); }
  }

  return (
    <div>
      <ErrorLine msg={error} />
      <ul className="divide-y divide-white/10">
        {orders.map((o) => (
          <li key={o.id} className="py-4 flex flex-wrap justify-between gap-4 items-center">
            <div>
              <p className="font-mono text-sm">{o.order_number}</p>
              <p className="text-ash text-xs">{o.profiles?.full_name || 'Customer'} · {new Date(o.created_at).toLocaleDateString('en-IN')}</p>
            </div>
            <div className="flex items-center gap-4">
              <span>{formatINR(o.total)}</span>
              <select className="field w-40 py-2" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/admin/reviews').then((r) => setReviews(r.data)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function remove(id) {
    try { await api(`/admin/reviews/${id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  }

  return (
    <div>
      <ErrorLine msg={error} />
      <ul className="divide-y divide-white/10">
        {reviews.map((r) => (
          <li key={r.id} className="py-4 flex justify-between gap-6">
            <div>
              <p className="text-sm">{r.products?.name} · {'★'.repeat(r.rating)}</p>
              <p className="text-ash text-sm mt-1">{r.title} {r.body && `— ${r.body}`}</p>
            </div>
            <button onClick={() => remove(r.id)} className="text-red-300 text-xs underline h-fit">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Inventory() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [savedId, setSavedId] = useState('');

  useEffect(() => {
    api('/admin/inventory').then((r) => setRows(r.data)).catch((e) => setError(e.message));
  }, []);

  async function save(id, stock) {
    try {
      await api(`/admin/variants/${id}/stock`, { method: 'PATCH', body: { stock: Number(stock) } });
      setRows((r) => r.map((x) => (x.id === id ? { ...x, stock: Number(stock) } : x)));
      setSavedId(id);
      setTimeout(() => setSavedId(''), 1500);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <ErrorLine msg={error} />
      <p className="text-ash text-sm mb-4">Lowest stock first. Change a number and press Save.</p>
      <ul className="divide-y divide-white/10">
        {rows.map((r) => (
          <InventoryRow key={r.id} row={r} onSave={save} saved={savedId === r.id} />
        ))}
      </ul>
    </div>
  );
}

function InventoryRow({ row, onSave, saved }) {
  const [value, setValue] = useState(row.stock);
  return (
    <li className="py-3 flex flex-wrap items-center justify-between gap-4">
      <div className="text-sm">
        <p>{row.products?.name}</p>
        <p className="text-ash text-xs">{row.size} · {row.color}</p>
      </div>
      <div className="flex items-center gap-3">
        <input type="number" min="0" className="field w-24 py-2" value={value} onChange={(e) => setValue(e.target.value)} />
        <button onClick={() => onSave(row.id, value)} className="btn-outline px-4 py-2">{saved ? 'Saved' : 'Save'}</button>
      </div>
    </li>
  );
}



function Photos() {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/products?limit=60')
      .then((r) => {
        setProducts(r.data);
        if (r.data[0]) setProductId(r.data[0].id);
      })
      .catch((e) => setError(e.message));
  }, []);

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !productId) return;
    if (file.size > 5 * 1024 * 1024) return setError('Please choose an image under 5 MB.');

    setBusy(true);
    setError('');
    setMsg('');
    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read that file.'));
        reader.readAsDataURL(file);
      });
      await api('/admin/images', {
        method: 'POST',
        body: { productId, fileName: file.name, contentType: file.type, data },
      });
      setMsg('Photo uploaded. Refresh the product page to see it.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 max-w-md">
      <ErrorLine msg={error} />
      <select className="field" value={productId} onChange={(e) => setProductId(e.target.value)}>
        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <label className="btn-solid cursor-pointer inline-flex">
        {busy ? 'Uploading…' : 'Choose photo'}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
          onChange={upload} disabled={busy || !productId} />
      </label>
      {msg && <p className="text-sm text-ash">{msg}</p>}
      <p className="text-ash text-xs">The first photo becomes the main photo. JPG, PNG or WebP, under 5 MB.</p>
    </div>
  );
}