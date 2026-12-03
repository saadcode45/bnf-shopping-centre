"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import {
  FILTERS,
  TIKTOK,
  categories,
  matchesFilter,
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

// The Shop tab of the app: search, filters, sort, product grid.
// Product detail opens through onSelect (the sheet lives in AppShell,
// so a product tapped on Home opens the same detail).
export default function Shop({ products, initialFilter = "All", onSelect, saved, onToggleSaved, onAdd }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [sort, setSort] = useState("featured");
  const [density, setDensity] = useState("grid");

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

  return (
    <div className="shop">
      <div className="shop-head">
        <div>
          <h2>Shop</h2>
          <p className="shop-count">
            {visible.length} of {products.length} styles
            {filter !== "All" ? ` · ${filter}` : ""}
            {saved?.length > 0 ? ` · ${saved.length} saved` : ""}
          </p>
        </div>
        <a className="shop-tiktok" href={TIKTOK} target="_blank" rel="noreferrer">
          @bnfshoppingcentre209
        </a>
      </div>

      {/* Toolbar is sticky: search + sort + chips all live INSIDE it, so
          the chips can never slide underneath it while scrolling (that
          was clipping them halfway on phones). */}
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
            <a className="btn btn-whatsapp btn-sm" href={waLink(`Salam BNF, I want to see the ${filter}. What is the price?`)}>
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
            <ProductCard key={p.slug} product={p} index={i} saved={saved} onToggleSaved={onToggleSaved} onSelect={onSelect} onAdd={onAdd} />
          ))}
        </div>
      )}
    </div>
  );
}
