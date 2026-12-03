import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { formatINR } from '../services/api.js';

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useShop();

  if (!wishlist.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="section-title">Your wishlist is empty</h1>
        <p className="text-ash mt-3">Tap the heart on anything you want to keep.</p>
        <Link to="/shop" className="btn-solid mt-8 inline-flex">Browse the collection</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <h1 className="section-title mb-8">Wishlist</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {wishlist.map((w) => (
          <div key={w.id}>
            <Link to={`/product/${w.slug}`} className="block aspect-[3/4] bg-charcoal"><ProductImage src={w.image} alt={w.name} /></Link>
            <div className="mt-3 flex justify-between text-sm"><span className="uppercase truncate">{w.name}</span><span className="text-ash">{formatINR(w.price)}</span></div>
            <button onClick={() => toggleWishlist(w.productId)} className="text-ash hover:text-white text-xs mt-2 underline">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}
