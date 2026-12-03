import Reveal from "./Reveal";
import TabBar from "./TabBar";
import { fetchCatalogue } from "../lib/supabase";
import {
  TIKTOK,
  WA_DISPLAY,
  waGeneral,
  waLink,
  winterVideos as bundledWinter,
  latestDrops as bundledDrops,
  categories as bundledCategories,
} from "../lib/products";

// Catalogue comes from Supabase (bnf_products) when the table is seeded;
// otherwise the verified bundled catalogue is used. Either way the site
// shows only verified products — no invented prices or products.
export default async function Home() {
  const live = await fetchCatalogue();
  const winter = live?.winter?.length
    ? live.winter.map((r) => ({
        title: r.title,
        note: r.note,
        views: r.views,
        url: r.tiktok_url,
        ask: r.ask,
      }))
    : bundledWinter;
  const drops = live?.drops?.length
    ? live.drops.map((r) => ({
        title: r.title,
        note: r.note,
        url: r.tiktok_url,
        ask: r.ask,
      }))
    : bundledDrops;
  const categories = live?.categories?.length
    ? live.categories.map((r) => ({
        tile: r.tile || r.title.slice(0, 2).toUpperCase(),
        name: r.title,
        note: r.note,
      }))
    : bundledCategories;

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
        {/* ---------- Hero ---------- */}
        <section className="hero">
          <div className="container">
            <Reveal>
              <p className="hero-eyebrow">Saddar Bazaar · Layyah Road · Chowk Azam</p>
              <h1>
                <span>BNF</span>
                <span>Shopping</span>
                <span>Centre</span>
              </h1>
              <p className="hero-tagline">
                For all those customers who like to wear brands.
              </p>
              <p className="hero-sub">
                BNF Mens wear — winter stock, sweat shirts, tracksuits, safari
                suits, baggy denim, waistcoats and more. Pick a style and order
                on WhatsApp. Price on WhatsApp.
              </p>
              <div className="hero-ctas">
                <a className="btn btn-black" href={waGeneral}>
                  Order on WhatsApp
                </a>
                <a className="btn btn-outline-dark" href={TIKTOK} target="_blank" rel="noreferrer">
                  Watch on TikTok
                </a>
              </div>
              <div className="hero-stats">
                <div className="hero-stat">
                  <strong>1,868</strong>
                  <span>TikTok followers</span>
                </div>
                <div className="hero-stat">
                  <strong>41.9K</strong>
                  <span>TikTok likes</span>
                </div>
                <div className="hero-stat">
                  <strong>33</strong>
                  <span>Videos on TikTok</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Winter new arrivals ---------- */}
        <section className="section">
          <div className="container">
            <Reveal>
              <h2>Winter New Arrivals</h2>
              <p className="section-lead">
                The winter stock everyone is watching on TikTok — pinned on
                @bnfshoppingcentre209.
              </p>
            </Reveal>
            <div className="steps">
              {winter.map((v) => (
                <Reveal key={v.url}>
                  <article className="step">
                    <h3>{v.title}</h3>
                    <p>
                      {v.note}
                      {v.views ? ` · ${v.views}` : ""}
                    </p>
                    <div className="visit-actions">
                      <a className="btn btn-black btn-sm" href={waLink(v.ask)}>
                        Ask price on WhatsApp
                      </a>
                      <a
                        className="btn btn-outline-dark btn-sm"
                        href={v.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Watch on TikTok
                      </a>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Categories ---------- */}
        <section className="section section-soft" id="shop">
          <div className="container">
            <Reveal>
              <h2>Shop by Category</h2>
              <p className="section-lead">
                Tap a category to ask its price on WhatsApp. Prices are shared
                on WhatsApp — no price list on the site.
              </p>
            </Reveal>
            <div className="cat-grid">
              {categories.map((c) => (
                <Reveal key={c.name}>
                  <a
                    className="cat-card"
                    href={waLink(
                      `Salam BNF, I want to see the ${c.name}. What is the price?`
                    )}
                  >
                    <span className="cat-tile" aria-hidden="true">
                      {c.tile}
                    </span>
                    <span className="cat-body">
                      <h3>{c.name}</h3>
                      <p>{c.note}</p>
                      <span className="cat-price">Price on WhatsApp →</span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Latest drops ---------- */}
        <section className="section">
          <div className="container">
            <Reveal>
              <h2>Latest Drops on TikTok</h2>
              <p className="section-lead">
                The newest pieces from the shop&apos;s TikTok — watch the video,
                then ask the price on WhatsApp.
              </p>
            </Reveal>
            <div className="drop-list">
              {drops.map((d) => (
                <Reveal key={d.url}>
                  <article className="drop">
                    <div className="drop-main">
                      <h3>{d.title}</h3>
                      <p>{d.note}</p>
                    </div>
                    <div className="drop-actions">
                      <a className="btn btn-black btn-sm" href={waLink(d.ask)}>
                        Ask price
                      </a>
                      <a
                        className="btn btn-outline-dark btn-sm"
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Watch on TikTok
                      </a>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- How ordering works ---------- */}
        <section className="section section-soft">
          <div className="container">
            <Reveal>
              <h2>How Ordering Works</h2>
              <p className="section-lead">
                No cart, no account — just WhatsApp, like the shop already does
                on TikTok.
              </p>
            </Reveal>
            <div className="steps">
              <Reveal>
                <div className="step">
                  <span className="step-num">1</span>
                  <h3>Pick a style</h3>
                  <p>Choose a category or a latest drop from TikTok.</p>
                </div>
              </Reveal>
              <Reveal>
                <div className="step">
                  <span className="step-num">2</span>
                  <h3>Message on WhatsApp</h3>
                  <p>
                    Tap any &ldquo;Ask price&rdquo; button — your message opens
                    in WhatsApp to {WA_DISPLAY}.
                  </p>
                </div>
              </Reveal>
              <Reveal>
                <div className="step">
                  <span className="step-num">3</span>
                  <h3>Get price &amp; order</h3>
                  <p>The shop shares the price and confirms your order on WhatsApp.</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- Visit ---------- */}
        <section className="section" id="visit">
          <div className="container">
            <Reveal>
              <h2>Visit the Shop</h2>
              <p className="section-lead">
                Come to the shop in Chowk Azam, or order online on WhatsApp.
              </p>
            </Reveal>
            <div className="visit-grid">
              <Reveal>
                <div className="visit-card">
                  <h3>BNF Shopping Centre</h3>
                  <div className="visit-row">
                    <span className="visit-label">Address</span>
                    <span>Saddar Bazaar, Layyah Road, Chowk Azam, Layyah</span>
                  </div>
                  <div className="visit-row">
                    <span className="visit-label">WhatsApp</span>
                    <a href={waGeneral}>{WA_DISPLAY}</a>
                  </div>
                  <div className="visit-row">
                    <span className="visit-label">TikTok</span>
                    <a href={TIKTOK} target="_blank" rel="noreferrer">
                      @bnfshoppingcentre209
                    </a>
                  </div>
                  <div className="visit-actions">
                    <a className="btn btn-black" href={waGeneral}>
                      Order on WhatsApp
                    </a>
                    <a className="btn btn-outline-dark" href={TIKTOK} target="_blank" rel="noreferrer">
                      Follow on TikTok
                    </a>
                  </div>
                </div>
              </Reveal>
              <Reveal>
                <div className="visit-card">
                  <h3>On TikTok</h3>
                  <p style={{ margin: "0 0 8px", fontSize: 16 }}>
                    <strong>1,868 followers · 41.9K likes · 33 videos</strong>
                  </p>
                  <p style={{ margin: 0, fontSize: 15, color: "var(--muted)" }}>
                    Short in-store videos of the newest stock — winter arrivals,
                    sweat shirts, tracksuits, safari suits and the Baba kids
                    line. New videos almost every day.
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
            <a href={TIKTOK} target="_blank" rel="noreferrer">
              TikTok @bnfshoppingcentre209
            </a>
          </p>
          <p className="footer-small">
            Prices are shared on WhatsApp. No price list on this site.
          </p>
        </div>
      </footer>

      <TabBar />
    </>
  );
}
