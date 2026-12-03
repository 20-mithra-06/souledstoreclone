import { Link } from 'react-router-dom';

export function About() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 space-y-6">
      <h1 className="section-title">About SoulStore AI</h1>
      <p className="text-ash leading-relaxed">SoulStore AI is a fashion shop for men and women with an AI stylist built in. Pick an occasion, and the studio builds looks from pieces that are actually in stock.</p>
    </div>
  );
}

export function Contact() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 space-y-6">
      <h1 className="section-title">Contact</h1>
      <p className="text-ash">Questions about an order or a size? Email <a className="underline" href="mailto:hello@soulstore.example">hello@soulstore.example</a> and replace this address with your own before launch.</p>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <h1 className="section-title">Page not found</h1>
      <Link to="/" className="btn-solid mt-8 inline-flex">Back to home</Link>
    </div>
  );
}
