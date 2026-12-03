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
  WA_NUMBER,
  categories,
  effectivePrice,
  formatPrice,
} from "../lib/products";
import { logOrderIntent } from "../lib/supabase";

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function IconCart() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z" />
      <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
    </svg>
  );
}

function IconWhatsApp() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

// BNF as a mobile web app: one screen per tab, no long article scroll.
// Tabs: Home / Shop / Categories / TikTok / Order / Visit. Tapping a tab
// switches the view instantly; the glass tab bar is the navigation.
// `settings` / `categories` / `filters` come from Supabase when the
// dashboard tables exist (edited in /studio); otherwise the bundled
// values are used, so the site always works.
export default function AppShell({ products, settings, categories: liveCategories, filters }) {
  // Site content from /studio settings, with bundled fallbacks.
  const S = settings || {};
  const waNum = S.wa_number || WA_NUMBER;
  const waDisp = S.wa_display || WA_DISPLAY;
  const waL = (m) => `https://wa.me/${waNum}?text=${encodeURIComponent(m)}`;
  const waGen = waL("Salam BNF Shopping Centre, I want to order. Please share prices.");
  const cats = liveCategories?.length ? liveCategories : categories;
  const shopFilters = filters?.length ? filters : null;
  const [tab, setTab] = useState("home");
  const [shopFilter, setShopFilter] = useState("All");
  const [saved, setSaved] = useState([]);
  const [selected, setSelected] = useState(null);
  // Cart: [{slug, qty}], persisted in localStorage. Checkout is
  // WhatsApp only — one message with the whole cart, no account,
  // no payment on the site.
  const [cart, setCart] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);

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
  useEffect(() => {
    try {
      const raw = localStorage.getItem("bnf-cart");
      if (raw) setCart(JSON.parse(raw));
    } catch {}
    setCartLoaded(true);
  }, []);
  useEffect(() => {
    if (!cartLoaded) return;
    try {
      localStorage.setItem("bnf-cart", JSON.stringify(cart));
    } catch {}
  }, [cart, cartLoaded]);

  const addToCart = (product) => {
    setCart((c) => {
      const found = c.find((x) => x.slug === product.slug);
      if (found) return c.map((x) => (x.slug === product.slug ? { ...x, qty: x.qty + 1 } : x));
      return [...c, { slug: product.slug, qty: 1 }];
    });
  };
  const setQty = (slug, qty) => {
    setCart((c) =>
      qty <= 0 ? c.filter((x) => x.slug !== slug) : c.map((x) => (x.slug === slug ? { ...x, qty } : x))
    );
  };
  const cartItems = useMemo(
    () =>
      cart
        .map((ci) => {
          const p = products.find((x) => x.slug === ci.slug);
          return p ? { ...p, qty: ci.qty } : null;
        })
        .filter(Boolean),
    [cart, products]
  );
  const cartCount = cartItems.reduce((n, i) => n + i.qty, 0);
  // Total sums priced items only; an item with no price is confirmed
  // on WhatsApp and flagged under the total (every product currently
  // carries a sample price, so this is a safety net, not the norm).
  const cartUnpriced = cartItems.some((i) => !formatPrice(effectivePrice(i)));
  const cartTotal = cartItems.reduce((n, i) => n + (Number(effectivePrice(i)) || 0) * i.qty, 0);
  const cartWaLink = waL(
    `Salam BNF Shopping Centre, I want to order:\n${cartItems
      .map((i) => `• ${i.title} x${i.qty} — ${formatPrice((effectivePrice(i) || 0) * i.qty) || "price on WhatsApp"}`)
      .join("\n")}\nTotal: ${formatPrice(cartTotal) || "to be confirmed"}\nPlease confirm my order.`
  );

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
  // Shoppable TikTok feed: the pinned winter video (29.2K views, China
  // shipment) is featured on top; the rest of the videos follow,
  // most-viewed first, then shop order. Views are only shown where
  // TikTok-verified — never invented.
  const featuredVideo = useMemo(
    () => products.find((p) => p.slug === "winter-china-shipment") || null,
    [products]
  );
  const tiktokFeed = useMemo(
    () =>
      [...products]
        .filter((p) => p.slug !== "winter-china-shipment")
        .sort((a, b) => (b.viewsNum || 0) - (a.viewsNum || 0) || (a.sort_order || 0) - (b.sort_order || 0)),
    [products]
  );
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
    <>
      <header className="header">
        {S.announcement ? <div className="announce">{S.announcement}</div> : null}
        <div className="container header-inner">
          <a className="brand brand-logo" href="#top" aria-label="BNF Shopping Centre — home">
            {/* Header logo: background removed (public/logo-transparent.png) —
                only the black BNF text/mark and its soft glow highlight, no
                black box, no chip, no background fill. */}
            <img src="/logo-transparent.png" alt="BNF Shopping Centre" width="211" height="228" />
          </a>
          <div className="header-actions">
            <button
              type="button"
              className="cart-btn"
              onClick={() => switchTab("cart")}
              aria-label={cartCount > 0 ? `Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}` : "Cart, empty"}
            >
              <IconCart />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
            {/* Header WhatsApp: logo-only button (no text) — the big
                "WhatsApp Order" text button was removed per user ask. */}
            <a className="wa-icon-btn" href={waGen} aria-label="Chat on WhatsApp — order on WhatsApp">
              <IconWhatsApp />
            </a>
          </div>
        </div>
      </header>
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
              <p className="hero-eyebrow">{S.hero_eyebrow || "New in · Saddar Bazaar, Chowk Azam"}</p>
              <h1 className="hero-title">
                <span>{S.hero_title_1 || "Winter"}</span>
                <span>{S.hero_title_2 || "Arrivals"}</span>
              </h1>
              <p className="hero-sub">{S.hero_sub || "New winter stock just arrived — the China shipment, in store now."}</p>
              <div className="hero-ctas">
                <button className="btn btn-light" onClick={() => goShop("Winter")}>Shop Winter</button>
                <a className="btn btn-whatsapp" href={waGen}>Order on WhatsApp</a>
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
                  <ProductCard key={p.slug} product={p} index={i} onSelect={setSelected} onAdd={addToCart} />
                ))}
              </div>
              <div className="view-head" style={{ marginTop: 32 }}>
                <h2>New in — winter</h2>
                <button className="view-more" onClick={() => goShop("Winter")}>See all →</button>
              </div>
              <div className="product-grid">
                {winter.map((p, i) => (
                  <ProductCard key={p.slug} product={p} index={i} onSelect={setSelected} onAdd={addToCart} />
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
                  <a className="btn btn-whatsapp btn-sm" href={waL(SALE_ASK)}>Ask what&apos;s on sale</a>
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
              onAdd={addToCart}
              filters={shopFilters}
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
                {cats.map((c) => (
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

      {/* ---------- TIKTOK — shoppable video feed ---------- */}
      {tab === "tiktok" && (
        <div className="view" key="tiktok">
          <section className="section section-tight">
            <div className="container">
              <h2>On TikTok</h2>
              <p className="section-lead">Short in-store videos of the newest stock, almost every day — tap a video to shop it.</p>

              {/* Profile card: real stats, checked 2026-12-02. */}
              <div className="tt-profile">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="tt-logo" src="/logo-transparent.png" alt="BNF Shopping Centre logo" />
                <div className="tt-profile-main">
                  <h3>@bnfshoppingcentre209</h3>
                  <p>BNF Shopping Centre — Mens wear</p>
                  <div className="tt-stats">
                    <span><strong>1,868</strong> followers</span>
                    <span><strong>41.9K</strong> likes</span>
                    <span><strong>33</strong> videos</span>
                  </div>
                </div>
                <a className="btn btn-black btn-sm tt-follow" href={TIKTOK} target="_blank" rel="noreferrer">Follow</a>
              </div>

              {/* Featured: the pinned winter video, most-watched on the account. */}
              {featuredVideo && (
                <article className="tt-featured">
                  <a
                    className="tt-featured-media"
                    href={featuredVideo.tiktok_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Watch ${featuredVideo.title} on TikTok — ${featuredVideo.views || "video"}`}
                  >
                    {featuredVideo.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={featuredVideo.photo_url} alt={featuredVideo.title} loading="lazy" />
                    ) : null}
                    <span className="tt-pinned">Pinned video</span>
                    {featuredVideo.views && <span className="tt-views-chip">▶ {featuredVideo.views}</span>}
                    <span className="tt-play" aria-hidden="true">▶</span>
                  </a>
                  <div className="tt-featured-body">
                    <h3>{featuredVideo.title}</h3>
                    <p>{featuredVideo.note}</p>
                    <p className="tt-price">{formatPrice(effectivePrice(featuredVideo)) || "Price on WhatsApp"}</p>
                    <div className="tt-actions">
                      <button type="button" className="btn btn-black btn-sm" onClick={() => setSelected(featuredVideo)}>Shop this</button>
                      <a className="btn btn-outline-dark btn-sm" href={featuredVideo.tiktok_url} target="_blank" rel="noreferrer">Watch on TikTok</a>
                    </div>
                  </div>
                </article>
              )}

              <h3 className="tt-feed-title">Shop the videos</h3>
              <div className="tt-feed">
                {tiktokFeed.map((v) => (
                  <article key={v.slug} className="tt-card">
                    <button type="button" className="tt-thumb" onClick={() => setSelected(v)} aria-label={`Open ${v.title}`}>
                      {v.photo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={v.photo_url} alt="" loading="lazy" />
                      ) : (
                        <span className="product-tile" aria-hidden="true">{v.tile}</span>
                      )}
                      <span className="tt-thumb-play" aria-hidden="true">▶</span>
                    </button>
                    <div className="tt-body">
                      <h3>{v.title}</h3>
                      <p>{v.note}{v.views && !v.note.includes("views") ? ` · ${v.views}` : ""}</p>
                      <p className="tt-price">{formatPrice(effectivePrice(v)) || "Price on WhatsApp"}</p>
                      <div className="tt-actions">
                        <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setSelected(v)}>Shop this</button>
                        <a className="btn btn-outline-dark btn-sm" href={v.tiktok_url} target="_blank" rel="noreferrer">Watch on TikTok</a>
                      </div>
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
              <button type="button" className="btn btn-black btn-block" style={{ marginBottom: 20 }} onClick={() => switchTab("cart")}>
                View cart{cartCount > 0 ? ` (${cartCount} item${cartCount === 1 ? "" : "s"} — ${formatPrice(cartTotal) || "to be confirmed"})` : " — empty"}
              </button>
              <div className="steps">
                <div className="step"><span className="step-num">1</span><h3>Pick a style</h3><p>Choose a product in the Shop tab.</p></div>
                <div className="step"><span className="step-num">2</span><h3>Message on WhatsApp</h3><p>Tap Order — your message opens in WhatsApp to {waDisp}.</p></div>
                <div className="step"><span className="step-num">3</span><h3>Get price &amp; order</h3><p>The shop shares the price and confirms your order.</p></div>
              </div>
              <a className="btn btn-whatsapp btn-block" style={{ marginTop: 20 }} href={waGen}>Order on WhatsApp — {waDisp}</a>
              <h3 style={{ marginTop: 28 }}>Quick order</h3>
              <div className="drop-list">
                {products.slice(0, 5).map((p) => (
                  <article key={p.slug} className="drop">
                    <div className="drop-main">
                      <h3>{p.title}</h3>
                      <p>{formatPrice(effectivePrice(p)) || "Price on WhatsApp"}</p>
                    </div>
                    <div className="drop-actions">
                      <a className="btn btn-whatsapp btn-sm" href={waL(p.ask)}>Order</a>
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
                  <div className="visit-row"><span className="visit-label">Address</span><span>{S.address || "Saddar Bazaar, Layyah Road, Chowk Azam, Layyah"}</span></div>
                  {S.hours ? <div className="visit-row"><span className="visit-label">Hours</span><span>{S.hours}</span></div> : null}
                  <div className="visit-row"><span className="visit-label">WhatsApp</span><a href={waGen}>{waDisp}</a></div>
                  <div className="visit-row"><span className="visit-label">TikTok</span><a href={TIKTOK} target="_blank" rel="noreferrer">{S.tiktok_handle || "@bnfshoppingcentre209"}</a></div>
                  <div className="visit-actions">
                    <a className="btn btn-whatsapp" href={waGen}>Order on WhatsApp</a>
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

      {/* ---------- CART ---------- */}
      {tab === "cart" && (
        <div className="view" key="cart">
          <section className="section section-tight">
            <div className="container">
              <h2>Your cart</h2>
              {cartItems.length === 0 ? (
                <div className="empty">
                  <h3>Your cart is empty</h3>
                  <p>Nothing in here yet — pick a winter style, a sweat shirt or a tracksuit and add it.</p>
                  <div className="empty-actions">
                    <button type="button" className="btn btn-black" onClick={() => goShop("All")}>Shop now</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="cart-list">
                    {cartItems.map((i) => (
                      <article key={i.slug} className="cart-item">
                        {i.photo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img className="cart-thumb" src={i.photo_url} alt={i.title} />
                        ) : (
                          <span className="cart-thumb cart-thumb-tile" aria-hidden="true">{i.tile}</span>
                        )}
                        <div className="cart-main">
                          <h3>{i.title}</h3>
                          <p>{formatPrice(effectivePrice(i)) || "Price on WhatsApp"}</p>
                        </div>
                        <div className="cart-qty" aria-label={`Quantity for ${i.title}`}>
                          <button type="button" className="qty-btn" onClick={() => setQty(i.slug, i.qty - 1)} aria-label="Decrease quantity">−</button>
                          <span className="qty-num">{i.qty}</span>
                          <button type="button" className="qty-btn" onClick={() => setQty(i.slug, i.qty + 1)} aria-label="Increase quantity">+</button>
                        </div>
                        <div className="cart-line">
                          <strong>{formatPrice((effectivePrice(i) || 0) * i.qty) || "—"}</strong>
                          <button type="button" className="cart-remove" onClick={() => setQty(i.slug, 0)}>Remove</button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <div className="cart-total">
                    <span>Total</span>
                    <strong>{formatPrice(cartTotal) || "To be confirmed"}</strong>
                  </div>
                  {cartUnpriced && (
                    <p className="cart-note">Some items have no price yet — the shop will confirm those on WhatsApp.</p>
                  )}
                  <a
                    className="btn btn-whatsapp btn-block"
                    style={{ marginTop: 16 }}
                    href={cartWaLink}
                    onClick={() => logOrderIntent({ title: "Cart order", total: cartTotal })}
                  >
                    Order cart on WhatsApp — {formatPrice(cartTotal) || "to be confirmed"}
                  </a>
                  <button type="button" className="btn btn-outline-dark btn-block" style={{ marginTop: 10 }} onClick={() => goShop("All")}>
                    Continue shopping
                  </button>
                </>
              )}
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
              {selected.is_on_sale && selected.sale_price_pkr ? (
                <span className="badge badge-sale">Sale</span>
              ) : selected.isNew ? (
                <span className="badge badge-new">New in</span>
              ) : null}
              {selected.views && <span className="badge badge-views" style={{ top: "auto", bottom: 12 }}>{selected.views}</span>}
            </div>
            <div className="sheet-body">
              <p className="product-cat">{selected.category}</p>
              <h3>{selected.title}</h3>
              <p className="sheet-note">{selected.note}</p>
              <div className="sheet-price-row">
                <Price product={selected} />
                <span className="sheet-price-hint">
                  {formatPrice(effectivePrice(selected)) ? "Order on WhatsApp" : "Price shared on WhatsApp"}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-outline-dark btn-block"
                onClick={() => addToCart(selected)}
              >
                Add to Cart — {formatPrice(effectivePrice(selected)) || "Price on WhatsApp"}
              </button>
              <a
                className="btn btn-whatsapp btn-block"
                href={waL(selected.ask)}
                onClick={() => logOrderIntent({ slug: selected.slug, title: selected.title, total: effectivePrice(selected) })}
              >
                Order on WhatsApp — {formatPrice(effectivePrice(selected)) ? formatPrice(effectivePrice(selected)) : "ask price"}
              </a>
              {selected.tiktok_url && (
                <a className="btn btn-outline-dark btn-block" href={selected.tiktok_url} target="_blank" rel="noreferrer">
                  <IconPlay /> Watch on TikTok
                </a>
              )}
              <button
                type="button"
                className="btn btn-outline-dark btn-block"
                onClick={(e) => toggleSaved(e, selected.slug)}
              >
                {saved.includes(selected.slug) ? "Saved ✓ — tap to remove" : "Save this style"}
              </button>
              <p className="sheet-meta">
                {S.address || "Saddar Bazaar, Layyah Road, Chowk Azam"} · WhatsApp {waDisp} · No account needed — order straight on WhatsApp.
              </p>
              {related.length > 0 && (
                <div className="related">
                  <h4>You may also like</h4>
                  <div className="related-list">
                    {related.map((r) => (
                      <button key={r.slug} className="related-item" onClick={() => setSelected(r)}>
                        <span className="related-tile" aria-hidden="true">{r.tile}</span>
                        <span className="related-name">{r.title}</span>
                        <span className="related-price">{formatPrice(effectivePrice(r)) || "Price on WhatsApp"}</span>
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
    </>
  );
}
