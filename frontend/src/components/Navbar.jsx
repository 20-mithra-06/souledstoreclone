import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

const LINKS = [
  { to: '/men', label: 'Men' },
  { to: '/women', label: 'Women' },
  { to: '/footwear', label: 'Footwear' },
  { to: '/accessories', label: 'Accessories' },
  { to: '/ai-studio', label: 'AI Studio' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const { user, isAdmin, signOut } = useAuth();
  const { cart, wishlist } = useShop();
  const navigate = useNavigate();

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };

  const itemCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="font-display text-xl tracking-[0.25em]">SOULSTORE<span className="text-ash">.AI</span></Link>

        <nav className="hidden lg:flex items-center gap-7 font-mono text-xs uppercase tracking-[0.18em]">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'text-white' : 'text-ash hover:text-white')}>Home</NavLink>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'text-white' : 'text-ash hover:text-white')}>{l.label}</NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-5">
          <form onSubmit={submitSearch} className="hidden md:flex items-center border-b border-white/20 focus-within:border-white">
            <Search size={16} className="text-ash" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search products"
              className="bg-transparent px-2 py-1 text-sm w-36 focus:outline-none" />
          </form>
          <Link to="/wishlist" aria-label="Wishlist" className="relative">
            <Heart size={20} />
            {wishlist.length > 0 && <span className="absolute -top-2 -right-2 bg-white text-black text-[10px] px-1.5 rounded-full">{wishlist.length}</span>}
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative">
            <ShoppingBag size={20} />
            {itemCount > 0 && <span className="absolute -top-2 -right-2 bg-white text-black text-[10px] px-1.5 rounded-full">{itemCount}</span>}
          </Link>
          {user ? (
            <div className="hidden md:flex items-center gap-4 font-mono text-xs uppercase tracking-widest">
              <Link to="/orders" className="text-ash hover:text-white">Orders</Link>
              {isAdmin && <Link to="/admin" className="text-ash hover:text-white">Admin</Link>}
              <Link to="/profile" aria-label="Profile"><User size={20} /></Link>
              <button onClick={signOut} className="text-ash hover:text-white">Sign out</button>
            </div>
          ) : (
            <Link to="/login" className="hidden md:inline font-mono text-xs uppercase tracking-widest text-ash hover:text-white">Sign in</Link>
          )}
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/10 bg-ink px-4 py-5 space-y-4 font-mono text-sm uppercase tracking-widest">
          <form onSubmit={submitSearch}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="field" /></form>
          {LINKS.map((l) => <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block">{l.label}</Link>)}
          {user ? (
            <>
              <Link to="/orders" onClick={() => setOpen(false)} className="block">Orders</Link>
              <Link to="/profile" onClick={() => setOpen(false)} className="block">Profile</Link>
              {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="block">Admin</Link>}
              <button onClick={() => { signOut(); setOpen(false); }} className="block text-ash">Sign out</button>
            </>
          ) : <Link to="/login" onClick={() => setOpen(false)} className="block">Sign in</Link>}
        </div>
      )}
    </header>
  );
}
