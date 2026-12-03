"use client";

import { formatPrice } from "../lib/products";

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

export function Price({ product, pricePkr }) {
  // On sale: show the sale price with the old price crossed out.
  if (product && product.is_on_sale && product.sale_price_pkr) {
    return (
      <span className="price-wrap">
        <span className="price">{formatPrice(product.sale_price_pkr)}</span>
        {product.price_pkr ? <span className="price-old">{formatPrice(product.price_pkr)}</span> : null}
      </span>
    );
  }
  const formatted = formatPrice(pricePkr ?? (product ? product.price_pkr : null));
  if (formatted) return <span className="price">{formatted}</span>;
  return <span className="price-ask">Price on WhatsApp</span>;
}

// One clean product card, shared by the Shop grid/list and the Home
// featured rows. Matches the approved Shop mockups: photo, ONE badge
// only, name, price, one black Add pill — nothing else on the card.
// Save / Watch on TikTok / Order on WhatsApp live in the product
// detail sheet that opens when the card is tapped, so they are never
// lost, just not crowding the card.
// Product photos are stills from BNF's own TikTok videos for each
// product (one generic winter jacket photo for winter-new-stock) —
// real frames of the actual stock, standing in until the shop supplies
// proper product photos.
import { useState } from "react";

export default function ProductCard({ product: p, index = 0, layout = "grid", onSelect, onAdd }) {
  const [added, setAdded] = useState(false);
  const handleAdd = (e) => {
    e.stopPropagation();
    onAdd?.(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };
  // ONE badge only: SALE wins when the product is on sale, then
  // verified TikTok views, otherwise "New in" for new arrivals.
  // Never two badges stacked.
  const badge =
    p.is_on_sale && p.sale_price_pkr ? (
      <span className="badge badge-sale">Sale</span>
    ) : p.views ? (
      <span className="badge badge-views">{p.views}</span>
    ) : p.isNew ? (
      <span className="badge badge-new">New in</span>
    ) : null;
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
        {badge}
      </div>
      <div className="product-body">
        <h3>{p.title}</h3>
        {layout === "list" && <p className="product-note">{p.note}</p>}
        <div className="product-foot">
          <Price product={p} />
          <button
            type="button"
            className="btn btn-black btn-sm product-add"
            onClick={handleAdd}
          >
            {added ? "Added ✓" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
