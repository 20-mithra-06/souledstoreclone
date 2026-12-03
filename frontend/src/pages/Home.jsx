import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import ProductImage from '../components/ProductImage.jsx';

// Hero collage images, all stored in frontend/public/assets/hero/
// One hero image for now. Add more entries here later to turn it into a rotating carousel.
const HERO_SLIDES = [
  { src: '/assets/hero/hero-men-main.jpg', alt: 'Men’s black long coat editorial' },
];

// Desktop hero: black-and-white editorial layout, bold wide headline, two outline/solid buttons, image collage with arrows.
function DesktopHero({ index }) {
  return (
    <section className="hidden md:block px-8 pt-8 pb-14">
      <div className="max-w-7xl mx-auto bg-[#141414] p-10 grid grid-cols-2 gap-8">
        <div className="flex flex-col justify-between">
          <h1 className="font-display text-6xl lg:text-7xl leading-[0.95] uppercase tracking-tight">
            Luxury in its deepest shade
          </h1>
          <p className="font-mono text-sm text-ash mt-6 max-w-sm">Crafted for those who command elegance without speaking a word.</p>
          <div className="flex gap-4 mt-8">
            <Link to="/women" className="btn-solid">Shop Women</Link>
            <Link to="/men" className="btn-solid">Shop Men</Link>
          </div>
        </div>
        <div className="relative aspect-[3/4] bg-charcoal">
          <ProductImage src={HERO_SLIDES[index].src} alt={HERO_SLIDES[index].alt} />
        </div>
      </div>
    </section>
  );
}

// Mobile hero: stacked, phone-first layout with a clear two-button call to action.
function MobileHero() {
  return (
    <section className="md:hidden px-4 pt-6 pb-10">
      <h1 className="font-display text-4xl uppercase leading-[0.95]">Find your match</h1>
      <p className="font-mono text-xs text-ash mt-3">Men’s, women’s and AI-styled outfits in one place.</p>
      <div className="aspect-[4/5] bg-charcoal mt-6"><ProductImage src={HERO_SLIDES[0].src} alt={HERO_SLIDES[0].alt} /></div>
      <div className="grid grid-cols-2 gap-3 mt-5">
        <Link to="/men" className="btn-solid">Shop Men</Link>
        <Link to="/women" className="btn-outline">Shop Women</Link>
      </div>
    </section>
  );
}

function Rail({ title, to, products }) {
  if (!products?.length) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
      <div className="flex items-end justify-between mb-6">
        <h2 className="section-title">{title}</h2>
        {to && <Link to={to} className="font-mono text-xs uppercase tracking-widest text-ash hover:text-white">View all</Link>}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
        {products.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

// Editorial banners (stored in frontend/public/assets/banners/)
function Banner({ src, title, to, cta }) {
  return (
    <Link to={to} className="relative block aspect-[16/7] bg-charcoal overflow-hidden">
      <ProductImage src={src} alt={title} />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-transparent flex items-center p-8">
        <div>
          <h3 className="section-title max-w-xs">{title}</h3>
          <span className="btn-outline mt-5 inline-flex">{cta}</span>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const [index] = useState(0);
  const [byGroup, setByGroup] = useState({});

  useEffect(() => {
    const load = async (params) => (await api(`/products?${params}`)).data;
    Promise.all([
      load('gender=men&limit=8&sort=newest'),
      load('gender=men&limit=8&sort=price_desc'),
      load('gender=women&limit=4'),
      load('gender=footwear&limit=4'),
      load('gender=accessories&limit=4'),
    ])
      .then(([men, menPremium, women, footwear, accessories]) =>
        setByGroup({ men, menPremium, women, footwear, accessories }))
      .catch(() => setByGroup({}));
  }, []);

  return (
    <div>
      <DesktopHero index={index} />
      <MobileHero />

      {/* Men's fashion gets the most space on the homepage */}
      <Rail title="Men’s new arrivals" to="/men" products={byGroup.men} />
      <Banner src="/assets/banners/banner-men-streetwear.jpg" title="Streetwear, built for the city" to="/men" cta="Shop streetwear" />
      <Rail title="Premium men’s outfits" to="/men" products={byGroup.menPremium} />
      <Rail title="Women’s collection" to="/women" products={byGroup.women} />
      <Rail title="Footwear" to="/footwear" products={byGroup.footwear} />
      <Rail title="Accessories" to="/accessories" products={byGroup.accessories} />

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="glass p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="section-title">Not sure what to wear?</h2>
            <p className="text-ash mt-3 max-w-md">Tell the AI Dressing Studio the occasion and your style. It builds full looks from the SoulStore catalogue.</p>
          </div>
          <Link to="/ai-studio" className="btn-solid">Open AI Studio</Link>
        </div>
      </section>
    </div>
  );
}
