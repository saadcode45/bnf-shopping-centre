"use client";

import { formatPrice, waLink } from "../lib/products";

export function IconHeart({ filled }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20.5C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.7 0 3.3.9 4.3 2.4 1-1.5 2.6-2.4 4.3-2.4 2.5 0 4.7 1.9 4.7 4.8 0 4-4 7.2-9 11.2Z" />
    </svg>
  );
}

export function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4.5v15l13-7.5-13-7.5Z" />
    </svg>
  );
}

export function Price({ pricePkr }) {
  const formatted = formatPrice(pricePkr);
  if (formatted) return <span className="price">{formatted}</span>;
  return <span className="price-ask">Price on WhatsApp</span>;
}

// One product card, shared by the Shop grid and the Home featured row.
// Product photos are stills from BNF's own TikTok videos for each
// product (one generic winter jacket photo for winter-new-stock) —
// real frames of the actual stock, standing in until the shop supplies
// proper product photos. The TikTok "Watch" link stays on every card.
import { useState } from "react";

export default function ProductCard({ product: p, index = 0, saved, onToggleSaved, onSelect, onAdd }) {
  const [added, setAdded] = useState(false);
  const handleAdd = (e) => {
    e.stopPropagation();
    onAdd?.(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };
  return (
    <article
      className="product-card"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      onClick={() => onSelect(p)}
    >
      <div className="product-media">
        {p.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photo_url} alt={p.title} loading="lazy" />
        ) : (
          <span className="product-tile" aria-hidden="true">{p.tile}</span>
        )}
        {p.isNew && <span className="badge badge-new">New in</span>}
        {p.views && <span className="badge badge-views" style={p.isNew ? { top: 48 } : undefined}>{p.views}</span>}
        <button
          className={`save-btn${saved?.includes(p.slug) ? " save-btn-active" : ""}`}
          onClick={(e) => { e.stopPropagation(); onToggleSaved?.(e, p.slug); }}
          aria-label={saved?.includes(p.slug) ? `Remove ${p.title} from saved` : `Save ${p.title}`}
        >
          <IconHeart filled={saved?.includes(p.slug)} />
        </button>
        {p.tiktok_url && (
          <span className="media-play" aria-hidden="true"><IconPlay /> TikTok</span>
        )}
      </div>
      <div className="product-body">
        <p className="product-cat">{p.category}</p>
        <h3>{p.title}</h3>
        <p className="product-note">{p.note}</p>
        <div className="product-foot">
          <Price pricePkr={p.price_pkr} />
          <button
            type="button"
            className="btn btn-outline-dark btn-sm product-add"
            onClick={handleAdd}
          >
            {added ? "Added ✓" : "Add to Cart"}
          </button>
          <a
            className="btn btn-whatsapp btn-sm product-order"
            href={waLink(p.ask)}
            onClick={(e) => e.stopPropagation()}
          >
            Order
          </a>
        </div>
      </div>
    </article>
  );
}
