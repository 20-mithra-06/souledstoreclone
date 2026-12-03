import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 mt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 grid gap-10 md:grid-cols-4 text-sm">
        <div>
          <p className="font-display text-lg tracking-[0.25em]">SOULSTORE.AI</p>
          <p className="text-ash mt-3">Smart fashion for men and women, with AI styling built in.</p>
        </div>
        <div className="font-mono text-xs uppercase tracking-widest space-y-2">
          <p className="text-ash mb-3">Shop</p>
          <Link to="/men" className="block hover:text-white">Men</Link>
          <Link to="/women" className="block hover:text-white">Women</Link>
          <Link to="/footwear" className="block hover:text-white">Footwear</Link>
          <Link to="/accessories" className="block hover:text-white">Accessories</Link>
        </div>
        <div className="font-mono text-xs uppercase tracking-widest space-y-2">
          <p className="text-ash mb-3">Help</p>
          <Link to="/about" className="block hover:text-white">About</Link>
          <Link to="/contact" className="block hover:text-white">Contact</Link>
          <Link to="/orders" className="block hover:text-white">Track order</Link>
        </div>
        <div className="text-ash">
          <p className="font-mono text-xs uppercase tracking-widest mb-3">Payments</p>
          <p>Cash on delivery available. Online payments can be added later.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-ash">© {new Date().getFullYear()} SoulStore AI</div>
    </footer>
  );
}
