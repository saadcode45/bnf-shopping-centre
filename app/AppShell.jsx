"use client";

import { useEffect, useMemo, useState } from "react";
import ProductCard, { IconPlay, Price } from "./ProductCard";
import Shop from "./Shop";
import TabBar from "./TabBar";
import {
  SALE_ASK,
  SALE_VIDEO_URL,
  TIKTOK,
  WA_DISPLAY,
  categories,
  formatPrice,
  waGeneral,
  waLink,
} from "../lib/products";

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

// BNF as a mobile web app: one screen per tab, no long article scroll.
// Tabs: Home / Shop / Categories / TikTok / Order / Visit. Tapping a tab
// switches the view instantly; the glass tab bar is the navigation.
export default function AppShell({ products }) {
  const [tab, setTab] = useState("home");
  const [shopFilter, setShopFilter] = useState("All");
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

  const goShop = (filter = "All") => {
    setShopFilter(filter);
    setTab("shop");
    window.scrollTo({ top: 0 });
  };
  const switchTab = (id) => {
    setTab(id);
    window.scrollTo({ top: 0 });
  };

  const winter = useMemo(() => products.filter((p) => p.category === "Winter"), [products]);
  const drops = useMemo(() => products.filter((p) => p.category !== "Winter"), [products]);
  // Hot Selling = only TikTok-verified popularity (view counts from the
  // shop's own TikTok, checked 2026-12-02). No invented "best seller" claims.
  const hot = useMemo(
    () => [...products].filter((p) => (p.viewsNum || 0) > 0).sort((a, b) => (b.viewsNum || 0) - (a.viewsNum || 0)).slice(0, 3),
    [products]
  );
  const related = useMemo(() => {
    if (!selected) return [];
    return products
      .filter((p) => p.slug !== selected.slug && (p.category === selected.category || p.tags.some((t) => selected.tags.includes(t))))
      .slice(0, 4);
  }, [selected, products]);

  return (
    <main id="top" className="app-shell">
      {/* ---------- HOME ---------- */}
      {tab === "home" && (
        <div className="view" key="home">
          {/* Premium brand hero: one big headline, one big real visual
              (a still from the shop's own pinned winter TikTok — the
              29.2K-view China shipment video), one primary CTA + green
              WhatsApp. Stats moved off the hero to the Visit/TikTok tabs. */}
          <section className="hero hero-compact hero-dark">
            <div className="container">
              <p className="hero-eyebrow">New in · Saddar Bazaar, Chowk Azam</p>
              <h1 className="hero-title">
                <span>Winter</span>
                <span>Arrivals</span>
              </h1>
              <p className="hero-sub">New winter stock just arrived — the China shipment, in store now.</p>
              <div className="hero-ctas">
                <button className="btn btn-light" onClick={() => goShop("Winter")}>Shop Winter</button>
                <a className="btn btn-whatsapp" href={waGeneral}>Order on WhatsApp</a>
              </div>
              <a
                className="hero-visual"
                href={(products.find((p) => p.slug === "winter-china-shipment") || {}).tiktok_url || TIKTOK}
                target="_blank"
                rel="noreferrer"
                aria-label="Watch the winter stock video on TikTok — 29.2K views"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/hero-winter.jpg" alt="Winter new stock at BNF Shopping Centre — new trousers held up in store" />
                <span className="hero-visual-play" aria-hidden="true">
                  <IconPlay />
                </span>
                <span className="hero-visual-chip">Watch on TikTok · 29.2K views</span>
              </a>
            </div>
          </section>

          <section className="section section-tight">
            <div className="container">
              <div className="view-head">
                <h2><span className="hot-flame" aria-hidden="true">🔥</span> Hot Selling</h2>
                <button className="view-more" onClick={() => goShop("All")}>See all →</button>
              </div>
              <p className="section-lead" style={{ marginTop: -6 }}>Most watched on the shop&apos;s TikTok.</p>
              <div className="product-grid">
                {hot.map((p, i) => (
                  <ProductCard key={p.slug} product={p} index={i} saved={saved} onToggleSaved={toggleSaved} onSelect={setSelected} />
                ))}
              </div>
              <div className="view-head" style={{ marginTop: 32 }}>
                <h2>New in — winter</h2>
                <button className="view-more" onClick={() => goShop("Winter")}>See all →</button>
              </div>
              <div className="product-grid">
                {winter.map((p, i) => (
                  <ProductCard key={p.slug} product={p} index={i} saved={saved} onToggleSaved={toggleSaved} onSelect={setSelected} />
                ))}
              </div>

              {/* On Sale — the ONLY verified sale: the shop's TikTok video
                  shows 8500 crossed out and 3500, with no product named
                  and no currency shown. The price is NOT attached to any
                  product; customers ask on WhatsApp which items are on sale. */}
              <div className="view-head" style={{ marginTop: 32 }}>
                <h2>On Sale</h2>
                <span className="badge-sale">SALE</span>
              </div>
              <article className="sale-card">
                <div className="sale-main">
                  <p className="sale-old">8,500</p>
                  <p className="sale-new">3,500</p>
                  <p className="sale-note">
                    Sale on TikTok — no product was named in the video, so the price is not put on any single item. Ask on WhatsApp which items are on sale.
                  </p>
                </div>
                <div className="sale-actions">
                  <a className="btn btn-whatsapp btn-sm" href={waLink(SALE_ASK)}>Ask what&apos;s on sale</a>
                  <a className="btn btn-outline-dark btn-sm" href={SALE_VIDEO_URL} target="_blank" rel="noreferrer">Watch the sale video</a>
                </div>
              </article>
            </div>
          </section>
        </div>
      )}

      {/* ---------- SHOP ---------- */}
      {tab === "shop" && (
        <div className="view" key={`shop-${shopFilter}`}>
          <div className="container">
            <Shop
              products={products}
              initialFilter={shopFilter}
              onSelect={setSelected}
              saved={saved}
              onToggleSaved={toggleSaved}
            />
          </div>
        </div>
      )}

      {/* ---------- CATEGORIES ---------- */}
      {tab === "categories" && (
        <div className="view" key="categories">
          <section className="section section-tight">
            <div className="container">
              <h2>Categories</h2>
              <p className="section-lead">Tap a category to open it in the shop.</p>
              <div className="cat-grid">
                {categories.map((c) => (
                  <button key={c.name} className="cat-card" onClick={() => goShop(c.filter)}>
                    <span className="cat-tile" aria-hidden="true">{c.tile}</span>
                    <span className="cat-body">
                      <h3>{c.name}</h3>
                      <p>{c.note}</p>
                      <span className="cat-price">Shop →</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ---------- TIKTOK ---------- */}
      {tab === "tiktok" && (
        <div className="view" key="tiktok">
          <section className="section section-tight">
            <div className="container">
              <h2>On TikTok</h2>
              <p className="section-lead">
                <strong>1,868 followers · 41.9K likes · 33 videos</strong> — short in-store videos of the newest stock, almost every day.
              </p>
              <div className="drop-list">
                {drops.map((d) => (
                  <article key={d.slug} className="drop">
                    <div className="drop-main">
                      <h3>{d.title}</h3>
                      <p>{d.note}{d.views ? ` · ${d.views}` : ""}</p>
                    </div>
                    <div className="drop-actions">
                      <a className="btn btn-whatsapp btn-sm" href={waLink(d.ask)}>Ask price</a>
                      <a className="btn btn-outline-dark btn-sm" href={d.tiktok_url} target="_blank" rel="noreferrer">Watch on TikTok</a>
                    </div>
                  </article>
                ))}
              </div>
              <div className="visit-actions" style={{ marginTop: 20 }}>
                <a className="btn btn-black" href={TIKTOK} target="_blank" rel="noreferrer">Follow @bnfshoppingcentre209</a>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ---------- ORDER ---------- */}
      {tab === "order" && (
        <div className="view" key="order">
          <section className="section section-tight">
            <div className="container">
              <h2>Order on WhatsApp</h2>
              <p className="section-lead">No cart, no account — just WhatsApp, like the shop already does on TikTok.</p>
              <div className="steps">
                <div className="step"><span className="step-num">1</span><h3>Pick a style</h3><p>Choose a product in the Shop tab.</p></div>
                <div className="step"><span className="step-num">2</span><h3>Message on WhatsApp</h3><p>Tap Order — your message opens in WhatsApp to {WA_DISPLAY}.</p></div>
                <div className="step"><span className="step-num">3</span><h3>Get price &amp; order</h3><p>The shop shares the price and confirms your order.</p></div>
              </div>
              <a className="btn btn-whatsapp btn-block" style={{ marginTop: 20 }} href={waGeneral}>Order on WhatsApp — {WA_DISPLAY}</a>
              <h3 style={{ marginTop: 28 }}>Quick order</h3>
              <div className="drop-list">
                {products.slice(0, 5).map((p) => (
                  <article key={p.slug} className="drop">
                    <div className="drop-main">
                      <h3>{p.title}</h3>
                      <p>{formatPrice(p.price_pkr) || "Price on WhatsApp"}</p>
                    </div>
                    <div className="drop-actions">
                      <a className="btn btn-whatsapp btn-sm" href={waLink(p.ask)}>Order</a>
                      <button className="btn btn-outline-dark btn-sm" onClick={() => setSelected(p)}>View</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ---------- VISIT ---------- */}
      {tab === "visit" && (
        <div className="view" key="visit">
          <section className="section section-tight">
            <div className="container">
              <h2>Visit the shop</h2>
              <p className="section-lead">Come to the shop in Chowk Azam, or order online on WhatsApp.</p>
              <div className="visit-grid">
                <div className="visit-card">
                  <h3>BNF Shopping Centre</h3>
                  <div className="visit-row"><span className="visit-label">Address</span><span>Saddar Bazaar, Layyah Road, Chowk Azam, Layyah</span></div>
                  <div className="visit-row"><span className="visit-label">WhatsApp</span><a href={waGeneral}>{WA_DISPLAY}</a></div>
                  <div className="visit-row"><span className="visit-label">TikTok</span><a href={TIKTOK} target="_blank" rel="noreferrer">@bnfshoppingcentre209</a></div>
                  <div className="visit-actions">
                    <a className="btn btn-whatsapp" href={waGeneral}>Order on WhatsApp</a>
                    <a className="btn btn-outline-dark" href={TIKTOK} target="_blank" rel="noreferrer">Follow on TikTok</a>
                  </div>
                </div>
                <div className="visit-card">
                  <h3>On TikTok</h3>
                  <p style={{ margin: "0 0 8px", fontSize: 16 }}><strong>1,868 followers · 41.9K likes · 33 videos</strong></p>
                  <p style={{ margin: 0, fontSize: 15, color: "var(--muted)" }}>
                    Short in-store videos of the newest stock — winter arrivals, sweat shirts, tracksuits, safari suits and the Baba kids line. New videos almost every day.
                  </p>
                </div>
              </div>
              <footer className="app-footer">
                <p><strong>BNF Shopping Centre</strong> — Mens wear for customers who like to wear brands.</p>
                <p>Prices are shared on WhatsApp unless a price is shown on the product. No price list on this site.</p>
              </footer>
            </div>
          </section>
        </div>
      )}

      {/* ---------- Product detail sheet (shared by Home / Shop / Order) ---------- */}
      {selected && (
        <div className="sheet-backdrop" onClick={() => setSelected(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={selected.title} onClick={(e) => e.stopPropagation()}>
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
              <a className="btn btn-whatsapp btn-block" href={waLink(selected.ask)}>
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

      <TabBar active={tab} onSelect={switchTab} />
    </main>
  );
}
