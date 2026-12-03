import Reveal from "./Reveal";
import TabBar from "./TabBar";
import Shop from "./Shop";
import { fetchCatalogue, rowToProduct } from "../lib/supabase";
import {
  PRODUCTS,
  TIKTOK,
  WA_DISPLAY,
  categories,
  waGeneral,
  waLink,
} from "../lib/products";

// Store app, not an article: compact hero, then the product grid first.
// Catalogue comes from Supabase (bnf_products) when the table is seeded;
// otherwise the verified bundled catalogue is used. Either way the site
// shows only verified products — no invented prices or products.
export default async function Home() {
  const live = await fetchCatalogue();
  let products = PRODUCTS;
  if (live?.rows?.length) {
    const shopRows = live.rows.filter((r) => r.kind !== "category");
    const mapped = shopRows.map((r) => {
      const fallback = PRODUCTS.find((p) => p.slug === r.slug);
      return rowToProduct(r, fallback);
    });
    if (mapped.length) products = mapped.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <a className="brand" href="#top">
            <span className="brand-name">BNF</span>
            <span className="brand-tag">Shopping Centre</span>
          </a>
          <a className="btn btn-black btn-sm header-cta" href={waGeneral}>
            WhatsApp Order
          </a>
        </div>
      </header>

      <main id="top">
        {/* Compact hero — the shop, not an article. Grid starts below. */}
        <section className="hero hero-compact">
          <div className="container">
            <Reveal>
              <p className="hero-eyebrow">Saddar Bazaar · Layyah Road · Chowk Azam</p>
              <h1>
                <span>BNF</span>
                <span>Shopping</span>
                <span>Centre</span>
              </h1>
              <p className="hero-tagline">For all those customers who like to wear brands.</p>
              <div className="hero-stats hero-stats-inline">
                <span><strong>1,868</strong> TikTok followers</span>
                <span><strong>41.9K</strong> likes</span>
                <span><strong>33</strong> videos</span>
                <span><strong>{products.length}</strong> styles in store</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* The store: search, filters, sort, product grid, detail view */}
        <Shop products={products} />

        {/* Compact ordering + visit — kept short, below the shop */}
        <section className="section section-soft">
          <div className="container">
            <Reveal>
              <h2>How ordering works</h2>
              <p className="section-lead">No cart, no account — just WhatsApp, like the shop already does on TikTok.</p>
            </Reveal>
            <div className="steps">
              <Reveal>
                <div className="step"><span className="step-num">1</span><h3>Pick a style</h3><p>Tap a product to see it, then order.</p></div>
              </Reveal>
              <Reveal>
                <div className="step"><span className="step-num">2</span><h3>Message on WhatsApp</h3><p>Your message opens in WhatsApp to {WA_DISPLAY}.</p></div>
              </Reveal>
              <Reveal>
                <div className="step"><span className="step-num">3</span><h3>Get price &amp; order</h3><p>The shop shares the price and confirms your order.</p></div>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section" id="visit">
          <div className="container">
            <Reveal>
              <h2>Visit the shop</h2>
              <p className="section-lead">Come to the shop in Chowk Azam, or order online on WhatsApp.</p>
            </Reveal>
            <div className="visit-grid">
              <Reveal>
                <div className="visit-card">
                  <h3>BNF Shopping Centre</h3>
                  <div className="visit-row"><span className="visit-label">Address</span><span>Saddar Bazaar, Layyah Road, Chowk Azam, Layyah</span></div>
                  <div className="visit-row"><span className="visit-label">WhatsApp</span><a href={waGeneral}>{WA_DISPLAY}</a></div>
                  <div className="visit-row"><span className="visit-label">TikTok</span><a href={TIKTOK} target="_blank" rel="noreferrer">@bnfshoppingcentre209</a></div>
                  <div className="visit-actions">
                    <a className="btn btn-black" href={waGeneral}>Order on WhatsApp</a>
                    <a className="btn btn-outline-dark" href={TIKTOK} target="_blank" rel="noreferrer">Follow on TikTok</a>
                  </div>
                </div>
              </Reveal>
              <Reveal>
                <div className="visit-card">
                  <h3>On TikTok</h3>
                  <p style={{ margin: "0 0 8px", fontSize: 16 }}><strong>1,868 followers · 41.9K likes · 33 videos</strong></p>
                  <p style={{ margin: 0, fontSize: 15, color: "var(--muted)" }}>
                    Short in-store videos of the newest stock — winter arrivals, sweat shirts, tracksuits, safari suits and the Baba kids line. New videos almost every day.
                  </p>
                  <p style={{ margin: "12px 0 0", fontSize: 14, color: "var(--muted)" }}>
                    Categories in store: {categories.map((c) => c.name).join(" · ")}.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-name">BNF Shopping Centre</div>
          <p>Mens wear for customers who like to wear brands.</p>
          <p>
            Saddar Bazaar, Layyah Road, Chowk Azam, Layyah · WhatsApp{" "}
            <a href={waGeneral}>{WA_DISPLAY}</a> ·{" "}
            <a href={TIKTOK} target="_blank" rel="noreferrer">TikTok @bnfshoppingcentre209</a>
          </p>
          <p className="footer-small">
            Prices are shared on WhatsApp unless a price is shown on the product. No price list on this site. ·{" "}
            <a href="/admin">Shop admin</a>
          </p>
        </div>
      </footer>

      <TabBar />
    </>
  );
}
