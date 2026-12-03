import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import ProductImage from './ProductImage.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatINR } from '../services/api.js';

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist } = useShop();
  const { user } = useAuth();
  const image = product.product_images?.find((i) => i.is_primary)?.image_url || product.product_images?.[0]?.image_url;
  const saved = wishlistIds.has(product.id);

  return (
    <div className="group relative">
      <Link to={`/product/${product.slug}`} className="block aspect-[3/4] overflow-hidden bg-charcoal">
        <ProductImage src={image} alt={product.name} className="transition duration-500 group-hover:scale-105" />
        {product.is_new && <span className="absolute top-3 left-3 bg-white text-black font-mono text-[10px] px-2 py-1 uppercase tracking-widest">New</span>}
      </Link>
      <button
        onClick={() => user ? toggleWishlist(product.id) : (window.location.href = '/login')}
        aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        className="absolute top-3 right-3 bg-ink/70 p-2 rounded-full"
      >
        <Heart size={16} className={saved ? 'fill-white text-white' : 'text-white'} />
      </button>
      <div className="mt-3 flex justify-between gap-2 text-sm">
        <Link to={`/product/${product.slug}`} className="uppercase tracking-wide truncate">{product.name}</Link>
        <span className="text-ash whitespace-nowrap">{formatINR(product.price)}</span>
      </div>
    </div>
  );
}
