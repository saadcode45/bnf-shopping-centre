"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FILTERS,
  TIKTOK,
  categories,
  formatPrice,
  matchesFilter,
  waGeneral,
  waLink,
} from "../lib/products";

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
function IconHeart({ filled }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20.5C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.7 0 3.3.9 4.3 2.4 1-1.5 2.6-2.4 4.3-2.4 2.5 0 4.7 1.9 4.7 4.8 0 4-4 7.2-9 11.2Z" />
    </svg>
  );
}
function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4.5v15l13-7.5-13-7.5Z" />
    </svg>
  );
}
function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  );
}
function IconList() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </svg>
  );
}

function Price({ pricePkr }) {
  const formatted = formatPrice(pricePkr);
  if (formatted) return <span className="price">{formatted}</span>;
  return <span className="price-ask">Price on WhatsApp</span>;
}

export default function Shop({ products }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("featured");
  const [density, setDensity] = useState("grid");
  const [saved, setSaved] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("bnf-saved");
      if (raw) setSaved(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("bnf-saved", JSON.stringify(saved));
    } catch {}
  }, [saved]);

  const toggleSaved = (e, slug) => {
    e.stopPropagation();
    setSaved((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));
  };

  const counts = useMemo(() => {
    const c = { All: products.length };
    for (const f of FILTERS.slice(1)) c[f] = products.filter((p) => matchesFilter(p, f)).length;
    return c;
  }, [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => matchesFilter(p, filter));
    if (q) {
      list = list.filter((p) =>
        `${p.title} ${p.category} ${p.note} ${p.tags.join(" ")}`.toLowerCase().includes(q)
      );
    }
    const byViews = (a, b) => (b.viewsNum || 0) - (a.viewsNum || 0);
    switch (sort) {
      case "newest":
        list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || byViews(a, b));
        break;
      case "views":
        list = [...list].sort(byViews);
        break;
      case "price-low":
        list = [...list].sort((a, b) => (a.price_pkr ?? Infinity) - (b.price_pkr ?? Infinity));
        break;
      case "price-high":
        list = [...list].sort((a, b) => (b.price_pkr ?? -1) - (a.price_pkr ?? -1));
        break;
      case "az":
        list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        list = [...list].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    }
    return list;
  }, [products, query, filter, sort]);

  const related = useMemo(() => {
    if (!selected) return [];
    return products
      .filter((p) => p.slug !== selected.slug && (p.category === selected.category || p.tags.some((t) => selected.tags.includes(t))))
      .slice(0, 4);
  }, [selected, products]);

  const pickCategory = (f) => {
    setFilter(f);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="shop" id="shop">
      <div className="container">
        <div className="shop-head">
          <div>
            <h2>Shop</h2>
            <p className="shop-count">
              {visible.length} of {products.length} styles
              {filter !== "All" ? ` · ${filter}` : ""}
              {saved.length > 0 ? ` · ${saved.length} saved` : ""}
            </p>
          </div>
          <a className="shop-tiktok" href={TIKTOK} target="_blank" rel="noreferrer">
            <IconPlay /> @bnfshoppingcentre209
          </a>
        </div>

        {/* Sticky store toolbar: search + sort + density — SSENSE/ASOS pattern */}
        <div className="toolbar">
          <label className="search">
            <IconSearch />
            <input
              type="search"
              placeholder="Search winter, sweat shirts, denim…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search products"
            />
            {query && (
              <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
                <IconClose />
              </button>
            )}
          </label>
          <div className="toolbar-row">
            <label className="sort">
              <span>Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="views">Most viewed</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="az">Name A–Z</option>
              </select>
            </label>
            <div className="density" role="group" aria-label="Grid density">
              <button className={density === "grid" ? "density-active" : ""} onClick={() => setDensity("grid")} aria-label="Grid view">
                <IconGrid />
              </button>
              <button className={density === "list" ? "density-active" : ""} onClick={() => setDensity("list")} aria-label="List view">
                <IconList />
              </button>
            </div>
          </div>
        </div>

        {/* Filter chips with live counts — Zara/SSENSE pattern */}
        <div className="chips" role="tablist" aria-label="Filter by category">
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              className={`chip${filter === f ? " chip-active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f} <span className="chip-count">{counts[f] ?? 0}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="empty">
            <h3>{filter === "Jackets" ? "Jackets — in store now" : "Nothing matches that search"}</h3>
            <p>
              {filter === "Jackets"
                ? "Jackets are in store — there is no single jacket video on TikTok yet, so no jacket is listed here. Message BNF on WhatsApp for today's jackets and prices."
                : "Try a different word, or clear the search and browse the full shop."}
            </p>
            <div className="empty-actions">
              <a className="btn btn-black btn-sm" href={waLink(`Salam BNF, I want to see the ${filter}. What is the price?`)}>
                Ask on WhatsApp
              </a>
              <button className="btn btn-outline-dark btn-sm" onClick={() => { setQuery(""); setFilter("All"); }}>
                Show all styles
              </button>
            </div>
          </div>
        ) : (
          <div className={`product-grid${density === "list" ? " product-list" : ""}`}>
            {visible.map((p, i) => (
              <article
                key={p.slug}
                className="product-card"
                style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
                onClick={() => setSelected(p)}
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
                    className={`save-btn${saved.includes(p.slug) ? " save-btn-active" : ""}`}
                    onClick={(e) => toggleSaved(e, p.slug)}
                    aria-label={saved.includes(p.slug) ? `Remove ${p.title} from saved` : `Save ${p.title}`}
                  >
                    <IconHeart filled={saved.includes(p.slug)} />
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
                    <a
                      className="btn btn-black btn-sm product-order"
                      href={waLink(p.ask)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Order
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Shop by category — compact tiles, tap to filter the grid */}
        <div className="cat-strip-head">
          <h3>Shop by category</h3>
          <p>Tap a category to filter the shop above.</p>
        </div>
        <div className="cat-strip">
          {categories.map((c) => (
            <button key={c.name} className="cat-chip" onClick={() => pickCategory(c.filter)}>
              <span className="cat-chip-tile" aria-hidden="true">{c.tile}</span>
              <span className="cat-chip-name">{c.name}</span>
              <span className="cat-chip-note">{c.note}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Product detail — bottom sheet on mobile, centred modal on desktop */}
      {selected && (
        <div className="sheet-backdrop" onClick={() => setSelected(null)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="sheet-close" onClick={() => setSelected(null)} aria-label="Close product">
              <IconClose />
            </button>
            <div className="sheet-media">
              {selected.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.photo_url} alt={selected.title} />
              ) : (
                <span className="product-tile" aria-hidden="true">{selected.tile}</span>
              )}
              {selected.isNew && <span className="badge badge-new">New in</span>}
              {selected.views && <span className="badge badge-views" style={{ top: "auto", bottom: 12 }}>{selected.views}</span>}
            </div>
            <div className="sheet-body">
              <p className="product-cat">{selected.category}</p>
              <h3>{selected.title}</h3>
              <p className="sheet-note">{selected.note}</p>
              <div className="sheet-price-row">
                <Price pricePkr={selected.price_pkr} />
                <span className="sheet-price-hint">
                  {formatPrice(selected.price_pkr) ? "Order on WhatsApp" : "Price shared on WhatsApp"}
                </span>
              </div>
              <a className="btn btn-black btn-block" href={waLink(selected.ask)}>
                Order on WhatsApp — {formatPrice(selected.price_pkr) ? formatPrice(selected.price_pkr) : "ask price"}
              </a>
              {selected.tiktok_url && (
                <a className="btn btn-outline-dark btn-block" href={selected.tiktok_url} target="_blank" rel="noreferrer">
                  <IconPlay /> Watch on TikTok
                </a>
              )}
              <p className="sheet-meta">
                Saddar Bazaar, Layyah Road, Chowk Azam · WhatsApp 03116471209 · No account needed — order straight on WhatsApp.
              </p>
              {related.length > 0 && (
                <div className="related">
                  <h4>You may also like</h4>
                  <div className="related-list">
                    {related.map((r) => (
                      <button key={r.slug} className="related-item" onClick={() => setSelected(r)}>
                        <span className="related-tile" aria-hidden="true">{r.tile}</span>
                        <span className="related-name">{r.title}</span>
                        <span className="related-price">{formatPrice(r.price_pkr) || "Price on WhatsApp"}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
