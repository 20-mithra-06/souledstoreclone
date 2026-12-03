import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';

const SORTS = [
  ['newest', 'Newest'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['name', 'Name'],
];

// Listing page for /shop, /men, /women, /footwear, /accessories.
export default function Products({ presetGender }) {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const gender = presetGender || params.get('gender') || '';
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'newest';
  const min = params.get('min') || '';
  const max = params.get('max') || '';

  useEffect(() => {
    api('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams({ sort, limit: 24 });
    if (gender) qs.set('gender', gender);
    if (category) qs.set('category', category);
    if (q) qs.set('q', q);
    if (min) qs.set('min', min);
    if (max) qs.set('max', max);
    api(`/products?${qs}`)
      .then((r) => { setProducts(r.data); setTotal(r.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [gender, category, q, sort, min, max]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  const title = presetGender ? presetGender.charAt(0).toUpperCase() + presetGender.slice(1) : q ? `Results for “${q}”` : 'All products';

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">{title}</h1>
          <p className="font-mono text-xs text-ash mt-2">{total} pieces</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input className="field w-48" placeholder="Search" defaultValue={q}
            onKeyDown={(e) => e.key === 'Enter' && update('q', e.currentTarget.value.trim())} aria-label="Search products" />
          <select className="field w-44" value={sort} onChange={(e) => update('sort', e.target.value)} aria-label="Sort">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-[220px_1fr] gap-10">
        <aside className="space-y-8 font-mono text-xs uppercase tracking-widest">
          {!presetGender && (
            <div>
              <p className="text-ash mb-3">Gender</p>
              {['men', 'women', 'footwear', 'accessories'].map((g) => (
                <button key={g} onClick={() => update('gender', gender === g ? '' : g)}
                  className={`block py-1 ${gender === g ? 'text-white' : 'text-ash hover:text-white'}`}>{g}</button>
              ))}
            </div>
          )}
          <div>
            <p className="text-ash mb-3">Category</p>
            <button onClick={() => update('category', '')} className={`block py-1 ${!category ? 'text-white' : 'text-ash hover:text-white'}`}>All</button>
            {categories
              .filter((c) => !gender || c.gender === gender || c.gender === 'unisex')
              .map((c) => (
                <button key={c.id} onClick={() => update('category', c.slug)}
                  className={`block py-1 text-left ${category === c.slug ? 'text-white' : 'text-ash hover:text-white'}`}>{c.name}</button>
              ))}
          </div>
          <div>
            <p className="text-ash mb-3">Price (₹)</p>
            <div className="flex gap-2">
              <input className="field px-2" placeholder="Min" defaultValue={min} onBlur={(e) => update('min', e.target.value)} />
              <input className="field px-2" placeholder="Max" defaultValue={max} onBlur={(e) => update('max', e.target.value)} />
            </div>
          </div>
        </aside>

        <div>
          {loading && <p className="text-ash">Loading the collection…</p>}
          {error && <p className="text-red-300">{error}</p>}
          {!loading && !error && products.length === 0 && <p className="text-ash">Nothing matches those filters yet.</p>}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-10">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
