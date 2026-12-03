import { useState } from 'react';

// Shows the product photo. If the file is missing, it shows a styled fallback that names the expected file,
// so nothing silently falls back to an unrelated image.
export default function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-gradient-to-br from-charcoal to-ink text-center p-4 ${className}`}>
        <span className="font-display text-sm uppercase tracking-widest text-white/80">{alt || 'SoulStore'}</span>
        <span className="font-mono text-[10px] text-ash mt-2 break-all">{src ? `missing: ${src}` : 'no image'}</span>
      </div>
    );
  }

  return (
    <img src={src} alt={alt || ''} loading="lazy" onError={() => setFailed(true)}
      className={`object-cover w-full h-full ${className}`} />
  );
}
