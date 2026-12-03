import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { api, formatINR } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage from '../components/ProductImage.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useShop();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState({ data: [], average: null, count: 0 });
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [review, setReview] = useState({ rating: 5, title: '', body: '' });
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    setError('');
    api(`/products/${slug}`)
      .then((r) => setProduct(r.data))
      .catch((e) => setError(e.message));
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    api(`/products/${product.id}/reviews`).then(setReviews).catch(() => {});
  }, [product]);

  const variants = product?.product_variants || [];
  const sizes = useMemo(() => [...new Set(variants.map((v) => v.size))], [variants]);
  const colors = useMemo(() => {
    const map = new Map();
    variants.forEach((v) => map.set(v.color, v.color_hex));
    return [...map.entries()];
  }, [variants]);
  const selected = variants.find((v) => v.size === size && v.color === color);
  const images = product?.product_images?.sort((a, b) => a.sort_order - b.sort_order) || [];

  async function handleAdd() {
    if (!user) return navigate('/login', { state: { from: `/product/${slug}` } });
    if (!selected) return setError('Please choose a size and colour.');
    try {
      await addToCart(selected.id, 1);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await api(`/products/${product.id}/reviews`, { method: 'POST', body: review });
      setReviewMsg('Thanks for your review.');
      const r = await api(`/products/${product.id}/reviews`);
      setReviews(r);
    } catch (err) {
      setReviewMsg(err.message);
    }
  }

  if (error && !product) return <div className="p-16 text-center text-ash">{error}</div>;
  if (!product) return <div className="p-16 text-center text-ash">Loading…</div>;

  const saved = wishlistIds.has(product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <nav className="font-mono text-xs text-ash uppercase tracking-widest mb-6">
        <Link to="/shop" className="hover:text-white">Shop</Link> / <span className="text-white">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <div className="aspect-[3/4] bg-charcoal">
            <ProductImage src={images[active]?.image_url} alt={product.name} />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3 mt-3">
              {images.map((img, i) => (
                <button key={img.id} onClick={() => setActive(i)} className={`aspect-square bg-charcoal border ${i === active ? 'border-white' : 'border-transparent'}`}>
                  <ProductImage src={img.image_url} alt={img.alt_text} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="font-mono text-xs text-ash uppercase tracking-widest">{product.categories?.name}</p>
          <h1 className="section-title mt-2">{product.name}</h1>
          <p className="text-2xl mt-4">{formatINR(product.price)}
            {product.compare_at_price && <span className="text-ash line-through text-base ml-3">{formatINR(product.compare_at_price)}</span>}
          </p>
          <p className="text-ash mt-5 leading-relaxed">{product.description}</p>

          <div className="mt-8">
            <p className="font-mono text-xs uppercase tracking-widest text-ash mb-3">Colour {color && `— ${color}`}</p>
            <div className="flex gap-3">
              {colors.map(([name, hex]) => (
                <button key={name} onClick={() => setColor(name)} aria-label={name}
                  className={`w-8 h-8 rounded-full border-2 ${color === name ? 'border-white' : 'border-white/20'}`}
                  style={{ backgroundColor: hex || '#333' }} />
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="font-mono text-xs uppercase tracking-widest text-ash mb-3">Size</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const inStock = variants.some((v) => v.size === s && (!color || v.color === color) && v.stock > 0);
                return (
                  <button key={s} disabled={!inStock} onClick={() => setSize(s)}
                    className={`px-4 py-2 border text-sm ${size === s ? 'bg-white text-black border-white' : 'border-white/30'} ${!inStock ? 'opacity-30 line-through' : ''}`}>{s}</button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 mt-10">
            <button onClick={handleAdd} className="btn-solid flex-1" disabled={selected?.stock === 0}>
              {selected?.stock === 0 ? 'Out of stock' : 'Add to bag'}
            </button>
            <button onClick={() => (user ? toggleWishlist(product.id) : navigate('/login'))} className="btn-outline px-4" aria-label="Wishlist">
              <Heart size={16} className={saved ? 'fill-white' : ''} />
            </button>
          </div>
          {selected && selected.stock <= 3 && selected.stock > 0 && <p className="text-amber-300 text-sm mt-3">Only {selected.stock} left.</p>}
          {error && <p className="text-red-300 text-sm mt-3">{error}</p>}
          {product.fabric && <p className="font-mono text-xs text-ash mt-8">Fabric: {product.fabric}</p>}
        </div>
      </div>

      <section className="mt-20 grid md:grid-cols-2 gap-12">
        <div>
          <h2 className="section-title">Reviews</h2>
          <p className="text-ash mt-2">
            {reviews.count ? <><Star size={14} className="inline -mt-1" /> {reviews.average} from {reviews.count} review{reviews.count > 1 ? 's' : ''}</> : 'No reviews yet.'}
          </p>
          <div className="mt-6 space-y-6">
            {reviews.data.map((r) => (
              <div key={r.id} className="border-t border-white/10 pt-4">
                <p className="text-sm">{'★'.repeat(r.rating)}<span className="text-ash">{'★'.repeat(5 - r.rating)}</span> <span className="font-semibold ml-2">{r.title}</span></p>
                <p className="text-ash text-sm mt-1">{r.body}</p>
                <p className="font-mono text-[10px] text-ash mt-2 uppercase">{r.profiles?.full_name || 'Customer'}</p>
              </div>
            ))}
          </div>
        </div>
        <form onSubmit={submitReview} className="glass p-6 space-y-4 self-start">
          <p className="font-mono text-xs uppercase tracking-widest text-ash">Write a review</p>
          <select className="field" value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
          </select>
          <input className="field" placeholder="Title" value={review.title} onChange={(e) => setReview({ ...review, title: e.target.value })} />
          <textarea className="field" rows={4} placeholder="How does it fit and feel?" value={review.body} onChange={(e) => setReview({ ...review, body: e.target.value })} />
          <button className="btn-solid w-full">Submit review</button>
          {reviewMsg && <p className="text-sm text-ash">{reviewMsg}</p>}
        </form>
      </section>
    </div>
  );
}
