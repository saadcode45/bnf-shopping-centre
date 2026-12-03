# BNF Shopping Centre — build log

## Status (2026-12-03, BNF Studio — full owner dashboard at /studio)
- ✅ Full dashboard built at once (user: "Build the full dashboard at once", 2026-12-03). Live at /studio — see below. The dashboard CODE is live; the dashboard is NOT usable end-to-end until the Supabase setup steps are done in the user's browser (SQL + auth user + bucket) — see "Setup still needed" below. No fake data anywhere: with zero recorded orders the dashboard shows Rs 0 / 0 orders.
- ✅ SECURITY — old open /admin DELETED: app/admin/ removed (route gone, /admin returns 404), supabase/bnf_products_price_admin.sql deleted, and the open "Owner edit bnf_products" policy (using(true)) dropped and replaced everywhere — including in supabase/bnf_products.sql, which now points at bnf_dashboard.sql and carries the owner-only policy instead. No /admin route, link or reference remains in the site code (only comments noting the deletion).
- ✅ New panel at /studio (NOT /admin). Login is real Supabase Auth, email + password, owner-only: only alifaheemlv@gmail.com can sign in or write. Anyone else — including any other signed-in user — is signed straight out and sees only the login screen. The path is not the security: RLS in the database checks the JWT email on every write, so the login is enforced twice. No service-role key anywhere in the repo.
- ✅ RLS (supabase/bnf_dashboard.sql — run once in the Supabase SQL editor, project dzqmpwjarunwjskmjzcm): public (anon) can only SELECT active products / categories / settings. All writes need the owner email. Cost prices live in a SEPARATE table (bnf_product_costs) with NO public policy at all — the public site never reads it and can never see a cost or profit figure. Order intents are INSERT-only for anon (a tap can be recorded, never read back).
- ✅ Dashboard home (/studio): revenue, profit, orders, avg order, WhatsApp taps, top products, best TikTok videos (verified views only), with Today / 7 days / 30 days / All time filters. Revenue counts paid + delivered orders only; profit = revenue − cost where every item has a known cost, otherwise "unknown — a cost price is missing" (never guessed).
- ✅ Products: full CRUD (add / edit / delete with confirm / hide-show / sort order), title, note, category, TikTok URL, price, cost price (dashboard-only), sale price + on-sale toggle, photo upload to Supabase Storage bucket bnf-product-photos (public read, owner-only write) with a photo-URL fallback when the bucket is not created yet.
- ✅ Sale manager: its own tab — set a sale price and toggle a product on/off sale. The public site then shows the sale price with the old price crossed out plus a SALE badge, automatically. The verified TikTok sale (8500 → 3500, no product named) is NOT attached to any product.
- ✅ Categories: add / rename (products move with the rename) / delete — deleting a category in use requires moving its products to another category first, nothing is silently orphaned. Categories drive the Shop filter chips and category cards on the public site.
- ✅ Orders: record WhatsApp orders manually (customer, phone, items with qty, auto total from the price/sale price, status new/paid/delivered/cancelled, note). Profit per order shown, or "unknown (cost missing)". WhatsApp taps are listed separately as "not confirmed sales" and are never counted in revenue/profit.
- ✅ Settings: WhatsApp number/display, address, hours, hero eyebrow/title/subtitle, TikTok handle, announcement bar — editable in the panel, read by the public site within ~60s, no rebuild.
- ✅ Public site integration (falls back to the bundled catalogue when the tables are missing, so the site always works): sale prices/badges on cards, detail sheet and cart totals use the effective (sale) price; Shop sort by price uses it too; WhatsApp number/address/hours/hero/announcement come from settings; order taps are logged as intents (fire-and-forget, never blocks the WhatsApp flow).
- ✅ Phone check PASSED (headless Chromium, production build, /tmp/pwcheck-bnf9/check.js): 30/30 checks at 360px and 390px — /studio shows the login screen only (owner email prefilled, no dashboard data, no sideways scroll), a wrong-password attempt stays on login with an error and opens no panel, /admin is 404, home hero + Hot Selling render, Shop tab shows products with the Grid/List toggle and no sideways scroll. Screenshots: /tmp/pwcheck-bnf9/studio-360.png, /tmp/pwcheck-bnf9/shop-360.png.
- ⚠️ Setup still needed (browser steps — this VM cannot reach supabase.co, so these were NOT done): (1) run supabase/bnf_dashboard.sql once in Supabase → SQL Editor (project dzqmpwjarunwjskmjzcm); (2) Authentication → Users → Add user → alifaheemlv@gmail.com, set a strong password, tick "Auto Confirm User"; (3) if the SQL could not create the bucket, create a PUBLIC Storage bucket named bnf-product-photos. Until (1) runs, /studio signs in fine but shows the "Setup still needed" notice and the public site keeps using its bundled catalogue.
- ⚠️ Not yet verified end-to-end: a real owner sign-in on the live site (needs the auth user above), and a real save through the panel (needs the tables above). The wrong-password path was verified locally; the error shown there was "Failed to fetch" because this VM cannot reach supabase.co — in the user's browser the request reaches Supabase and returns the real auth error / success.
- Note: @supabase/supabase-js@2 added as a dependency (npm install; package.json + package-lock.json updated).

## Status (2026-12-03, Shop rebuild: Grid + List, no header)
- ✅ Shop tab rebuilt with BOTH layouts and a selector (user: "Build
  both. Add an option to select. Grid or List. Remove that Shop and 9
  styles from hero", 2026-12-03). Follows the two approved sample
  mockups (grid + list) in the repo root
  (media-generation-bnf-shop-*-mockup-*.webp) — real products, real
  TikTok stills, existing sample prices only; the mockups' invented
  prices/badges (Rs 1,899, Rs 4,299, SALE/HOT) were NOT used.
  - Header REMOVED: no "Shop" heading, no "9 styles" / "9 of 9
    styles" count, no @bnfshoppingcentre209 pill on the Shop tab.
    The tab opens straight into search / sort / layout / chips.
  - Grid (default): clean 2-column grid at 360–390px. Each card:
    real photo (4:5), ONE badge only (verified TikTok views when the
    product has them, else "New in" — never both stacked), name,
    price (or "Price on WhatsApp"), ONE black Add pill. No heart, no
    TikTok button, no Order button on the card.
  - List: one product per row — square real photo left, name +
    one-line note + price + black Add pill right. Same one-badge
    rule, same tap-to-open-detail behaviour.
  - Grid / List selector: labelled toggle (icon + "Grid" / "List")
    in the toolbar next to Sort; active side is black. Default Grid.
  - Toolbar decluttered: search (kept), compact Sort (same 6
    options), one scrollable chip row with a right-edge fade so it
    reads as scrollable instead of cut off. Search, chips and sort
    all still work exactly as before.
  - Save is not lost: the card heart is gone, so the detail sheet
    gained a "Save this style" / "Saved ✓" toggle (same saved list).
    Sheet still has Add to Cart, Order on WhatsApp, Watch on TikTok,
    and the full uncropped photo.
  - Home rows use the same shared ProductCard, so they got the clean
    card too (one badge, one Add pill) — no other Home change.
  - Fit fix found in the visual check: price + Add side by side
    truncated the price to "Rs 2,..." on 160px-wide grid cards. In
    grid mode the price now sits on its own line with a full-width
    Add pill below it; list rows keep price + Add in one row.
- ✅ Phone check PASSED (headless Chromium, production build,
  /tmp/pwcheck/check-bnf8.js): 46/46 checks at 360px and 390px —
  no "Shop" heading / styles count, Grid/List toggle switches
  layouts, 9 cards/rows in each, max one badge per card, no heart /
  TikTok pill / Order on cards, Add fits, search "denim" → 2 cards,
  Winter chip → 2 cards, sort price low→high puts Rs 1,499 first, no
  sideways scroll in either layout, last card fully visible above
  the footer at max scroll, card tap opens the sheet with the full
  uncropped photo (ratio 0.75 = 0.75) and a Save button, Home cards
  clean. Screenshots: /tmp/pwcheck/bnf8-360-shop-grid.png,
  bnf8-360-shop-list.png, bnf8-360-sheet.png (+ 390px set).
  Note: two "last card" checks first failed only because the check
  script's scrollTo was caught mid-animation by the site's smooth
  scrolling — re-measured with instant scroll, the last card clears
  the footer with room to spare (bottom 575px vs footer top 722px).
  Not a site defect.
- ✅ LIVE ?v=15 (commit f8dab60, 2026-12-03): bnfshoppingcentre.vercel.app
  returns 200 with new CSS hash c543c7e0500e4791.css containing
  .layout-toggle and .product-add; served page JS chunk contains
  "Save this style" and "layout-toggle" and zero occurrences of the
  old header strings ("9 of 9 styles", "shop-tiktok", "9 styles").
  Old domain bnf-shopping-centre.vercel.app still returns 200.

## Status (2026-12-03, shoppable TikTok feed)
- ✅ TikTok tab rebuilt as a shoppable video feed (user approved the
  plan in chat, 2026-12-03): the old plain text list of drops is gone.
  - Profile card on top: BNF logo, @bnfshoppingcentre209, Follow
    button, real stats 1,868 followers · 41.9K likes · 33 videos
    (checked 2026-12-02), "short in-store videos of the newest stock,
    almost every day". Follow goes full-width under 420px so the
    handle fits on one line.
  - Featured first: the pinned winter video — Winter stock, China
    shipment, 29.2K views chip + play badge on its real still,
    "Pinned video" badge, Shop this + Watch on TikTok.
  - Feed below, most-viewed first (29.2K featured, then 17K winter
    new stock, 11.9K Baba tracksuit, then the rest in shop order):
    each card has the real TikTok still thumbnail with a play badge,
    product name, verified views badge where one exists (omitted
    where none — never invented), sample price where one exists
    (else "Price on WhatsApp"), and "Shop this" (opens the product
    detail sheet, Add to Cart / Order on WhatsApp work as elsewhere)
    + "Watch on TikTok" (opens that video in a new tab).
  - Fast on mobile data: thumbnails only, no autoplay, no TikTok embed.
  - Button-fit fix found in the phone check: equal-half buttons made
    "Watch on TikTok" spill 5px out of its pill at 360px
    (scrollWidth 98 vs clientWidth 93). Now "Shop this" is
    auto-width and "Watch on TikTok" takes the rest, 12px in feed
    cards, thumb 88px → 80px — both buttons measure scrollWidth ==
    clientWidth and sit fully inside their pills. Also fixed the
    Baba tracksuit note repeating "11.9K views" twice.
- ✅ Phone check PASSED (headless Chromium, production build,
  360px + 390px): no sideways scroll; profile card + stats correct;
  featured pinned video on top with 29.2K views; 8 feed cards with
  real stills + prices; "Shop this" opens the product sheet
  (Winter new stock, 900×1200 still, full image). Screenshots:
  /tmp/pwcheck/bnf7-360-tiktok.png, /tmp/pwcheck/bnf7-360-feed.png,
  /tmp/pwcheck/bnf7-360-sheet.png. Check scripts:
  /tmp/pwcheck/check-bnf7.js, /tmp/pwcheck/scroll-bnf7.js.
- ✅ LIVE VERIFIED 2026-12-03: https://bnfshoppingcentre.vercel.app/?v=14
  returns 200; served CSS (b54d99cdabbf4c45.css — new hash, not the
  ?v=13 one) contains `.tt-featured`, `.tt-feed`, `.tt-profile`,
  `.tt-thumb`; the live page JS chunk (page-c8784e408dc396f0.js)
  contains "Shop the videos", "Shop this", "winter-china-shipment"
  and "1,868". Commit 20fed48. Note: the headless-shell live check
  from this VM could not load the page (blank, 980px fallback —
  the known VM network limit for Chromium to Vercel; curl reaches
  it fine), so the live proof is the served CSS/JS above plus the
  local production-build phone check. Real-phone check by the user
  still pending.
- Everything else unchanged: footer icons-only 26px + dot, header
  WhatsApp logo button, cart, hero WINTER / ARRIVALS, sample prices,
  green WhatsApp buttons, Hot Selling, On Sale, no admin button.

## Status (2026-12-03, footer icons bigger + detail image uncropped)
- ✅ Footer icons: too small/lost after the ?v=12 shrink — now 26px
  (was 21px, 20px on ≤400px), stroke 1.8 → 2, tabs 44px → 52px,
  bar 54px → 66px total, body padding-bottom 96px → 108px. The
  ≤400px shrink rule is gone. Icons-only and the 5px black dot under
  the active tab are kept (no black pill).
- ✅ Product detail image: was `object-fit: cover` + absolute fill in
  a 220px-tall box, so tall portrait stills (all 933×1365, ratio
  0.68) showed only a slice. Now `object-fit: contain`, static,
  max-height 58vh, centred on a neutral #f2f2f2 background — the
  FULL product photo is visible at once, never cropped. Shop/home
  card thumbnails are unchanged (still cover, as intended).
- ✅ Phone check PASSED (headless Chromium, production build,
  360px + 390px): icons 26×26, dot 5px visible 5px below the active
  icon and inside the bar, zero text labels, no sideways scroll.
  Detail sheet for the tall winter trousers photo: natural 933×1365,
  displayed 317×464, ratio preserved 0.68, fully visible.
  Screenshots: /tmp/pwcheck/bnf6-360-home.png, /tmp/pwcheck/bnf6-360-sheet.png.
- ✅ LIVE VERIFIED 2026-12-03: https://bnfshoppingcentre.vercel.app/?v=13
  returns 200; served CSS (fac80d2c81c10ff7.css — new hash, not the
  ?v=12 one) contains `.tab svg{width:26px;height:26px}` and
  `.sheet-media img{...max-height:58vh;object-fit:contain...}`.
  Old domain bnf-shopping-centre.vercel.app also 200.
  Commit b9de844.

## Footer tabs (2026-12-03) — icons only, dot indicator
User: "Remove the text from footer buttons and instead of whole
selected button black just add a little black dot below. Also
minimize the footer section a little not much"
- `app/TabBar.jsx`: the `<span>{label}</span>` is gone — buttons are
  icons only, with `aria-label={label}` kept so screen readers and
  the tab-switching checks still know each tab. A
  `<span className="tab-dot" aria-hidden="true" />` sits below each
  icon; only the active tab's dot is filled.
- `app/globals.css`: `.tab-active` no longer has a black pill
  background — background transparent, icon colour darkens to ink.
  `.tab-dot` is 5×5px, round, black only when active. Tab
  min-height 52px → 44px, bar padding 6px → 4px, border-radius
  24px → 20px, icon 22px → 21px; body padding-bottom 104px → 96px.
  The bar stays glassy, fixed at the bottom on mobile, same centred
  floating pill on desktop. Everything else unchanged.

## Status (2026-12-03, footer tabs: icons only + dot indicator)
- ✅ Footer tab bar: text labels removed (icons only), active tab is a
  small black dot below the icon (no black pill), footer slightly
  more compact — bar 54px tall (was ~64px), tabs 44px (was 52px).
- ✅ Phone check PASSED (headless Chromium, production build,
  360px + 390px): 6 tabs, zero text labels, aria-labels intact
  (Home/Shop/Categories/TikTok/Order/Visit), active background
  transparent, dot 5×5 black rgb(10,10,10) visible under the active
  icon, tab switching moves the dot (Shop verified), no sideways
  scroll. Screenshot: /tmp/pwcheck/bnf5-360-home.png.
- ✅ LIVE VERIFIED 2026-12-03 08:53 UTC: https://bnfshoppingcentre.vercel.app/?v=12
  returns 200; served CSS (469826fba2a897e0.css) contains `.tab-dot`
  and `.tab-active{background:transparent;color:var(--ink)}` — no
  black pill. Old domain bnf-shopping-centre.vercel.app also 200.
  Commit 2b8dee2.

## Footer tabs (2026-12-03) — icons only, dot indicator
User: "Remove the text from footer buttons and instead of whole
selected button black just add a little black dot below. Also
minimize the footer section a little not much"
- `app/TabBar.jsx`: the `<span>{label}</span>` is gone — buttons are
  icons only, with `aria-label={label}` kept so screen readers and
  the tab-switching checks still know each tab. A
  `<span className="tab-dot" aria-hidden="true" />` sits below each
  icon; only the active tab's dot is filled.
- `app/globals.css`: `.tab-active` no longer has a black pill
  background — background transparent, icon colour darkens to ink.
  `.tab-dot` is 5×5px, round, black only when active. Tab
  min-height 52px → 44px, bar padding 6px → 4px, border-radius
  24px → 20px, icon 22px → 21px; body padding-bottom 104px → 96px.
  The bar stays glassy, fixed at the bottom on mobile, same centred
  floating pill on desktop. Everything else unchanged.

## Status (2026-12-03, header WhatsApp logo button + mobile fit)
- ✅ Header: big "WhatsApp Order" text button removed, replaced with a
  compact green WhatsApp logo button (see "Header WhatsApp logo" below).
  LIVE VERIFIED 2026-12-03 08:32 UTC: ?v=10 returns 200, served HTML
  contains `wa-icon-btn`, no `header-cta`, no "WhatsApp Order" text.
- ✅ Mobile fit: filter chips moved inside the sticky toolbar (see
  "Mobile fit" below) — they can no longer slide under the toolbar
  and get clipped halfway while scrolling.
- ✅ Full mobile-fit audit PASSED (headless Chromium, production build,
  360px + 390px, all 6 tabs + cart, scrolled + unscrolled): no page
  horizontal scroll (scrollWidth == innerWidth), no overflowing
  buttons, all 6 tab labels untruncated, header fits (logo + cart
  44px + WhatsApp logo 44px), chips fully visible inside the toolbar
  at scroll 0/140/400 and scrollable end-to-end (first chip visible
  at start, "Jackets 0" fully visible at end). Screenshots:
  /tmp/pwcheck/bnf-fit-360-shop-s140.png (chips fixed, mid-scroll).
  Note: the audit's first run flagged chips extending past the right
  viewport edge — that is the intended horizontal scroll of the chips
  row, not a defect (page scrollWidth stays 360/390).
- ✅ LIVE VERIFIED 2026-12-03 08:41 UTC for the chips fix + header logo
  button: https://bnf-shopping-centre.vercel.app/?v=11 returns 200;
  fresh crawl shows Home (Hot Selling, prices, On Sale); served HTML
  has `wa-icon-btn`, no `header-cta`, no "WhatsApp Order" text; served
  CSS contains `.toolbar .chips` and `.wa-icon-btn`; page JS chunk
  changed vs ?v=10 (new deployment serving). Headless live check from
  this VM was blocked by its tunnel (ERR_TUNNEL_CONNECTION_FAILED —
  VM network limit, not a site fault); the chips fix itself was verified
  in the full local audit on the exact committed code (see above), and
  the CSS/JS evidence confirms that same code is what is live.
- ⏳ Supabase table: NOT yet created — see "Supabase (one-time setup)".
- ✅ Hero REBUILT as a premium brand hero (see "Hero rebuild" below).
- ✅ Buttons resized for a 360px phone (see "Button sizing" below).
- ✅ Product images + SAMPLE prices on every product (see below).
- ✅ Cart added (see "Cart" below).
- ✅ Local phone check PASSED (headless Chromium, production build,
  360px + 390px): hero headline "WINTER / ARRIVALS", no stats in
  hero, hero image 320×400 at 360px; all 6 tabs with no sideways
  scroll and zero overflowing buttons; cart flow end-to-end — 9 Add
  buttons, badge 1 → 2, cart view with 2 items, total Rs 5,498
  (2,999 + 2,499), WhatsApp link carries both items + total to
  wa.me/923116471209, qty + → Rs 8,497, badge 3, cart still there
  after reload. Screenshots: /tmp/pwcheck/bnf6-hero-360.png (hero +
  header cart badge visible).
- ✅ LIVE VERIFIED 2026-12-03 08:28 UTC: https://bnf-shopping-centre.vercel.app/?v=9
  returns 200; served HTML contains the new hero ("Winter /
  Arrivals" spans, "Shop Winter", hero-winter.jpg) and the new
  product images; fresh crawl shows product images rendering
  (winter-china-shipment, winter-new-stock, baba-tracksuit), prices
  Rs 2,499 / Rs 2,999 / Rs 1,999 on the cards, and the On Sale
  8,500 → 3,500 card unchanged. Commit b91bad7.
- ⏳ Supabase table: NOT yet created — see "Supabase (one-time setup)".
  The site works fully without it (bundled verified catalogue), and the
  /admin price page shows a clear error until the table exists.

## Mobile fit (2026-12-03) — chips clipped on the user's phone
User sent a real phone screenshot: the filter chips row ("All 9",
"Winter 2", "Sweat Shirts 1", "Tr...") was cut off halfway vertically
and ran off the right edge. Root cause, reproduced locally at 360px:
the chips row lived OUTSIDE the sticky `.toolbar`, so while scrolling
it slid underneath the toolbar's glass (and then the header) — at
scrollY 140 the chips were 26px under the toolbar's bottom edge, at
scrollY 300 they were under the header itself. The screenshot matched
the local repro exactly.
Fix (`app/Shop.jsx`, `app/globals.css`):
- Chips moved INSIDE the sticky toolbar, after the sort/density row,
  so they stick with search/sort and stay fully visible at any scroll
  position. Inside the toolbar they bleed to its edges
  (`.toolbar .chips { margin: 12px -20px 0; padding: 0 20px 2px; }`).
- Sort row hardened for 360px: `.sort` gets `min-width: 0`, the select
  gets ellipsis, `.density` gets `flex-shrink: 0` — the sort can no
  longer push the grid/list toggle off-screen.
- Nothing else in the Shop layout changed: search bar, sort, density
  toggle, 2-column product grid, card buttons all already fit 360px
  and were left alone. Header (logo + cart + WhatsApp logo button)
  and the 6-tab bar already fit and were verified again in the audit.

## Header WhatsApp logo (2026-12-03)
User: "On the header instead of big Whatsapp order button just add
Whatsapp logo button". Changed only the header:
- Removed the big green "WhatsApp Order" text button from the header
  (`app/AppShell.jsx`, was `btn btn-whatsapp btn-sm header-cta`).
- New: a 44px circular green (#25D366) button with only the white
  WhatsApp logo glyph (`IconWhatsApp`, `.wa-icon-btn` in
  `app/globals.css`), aria-label "Chat on WhatsApp — order on
  WhatsApp", linking to the same general order link
  wa.me/923116471209. No text, no label.
- Header logo (transparent BNF) and the cart icon with its count badge
  are untouched and both fit beside the logo button at 360px.
- WhatsApp buttons everywhere else are unchanged — hero "Order on
  WhatsApp", product cards/sheet, Order tab, Visit tab all keep their
  full green buttons with text.

## ⚠️ SAMPLES — prices and photos are NOT shop-confirmed
User asked for sample prices and sample images (2026-12-03). These
MUST be replaced/confirmed before the site is shown to the shop as
final:
- PRICES: every product carries a sample price_pkr — Rs 1,499 (Baba
  baggy jeans), Rs 1,999 (Camofly sweat shirts, Baba tracksuit),
  Rs 2,499 (Winter China shipment, Baggy denim, Waistcoat),
  Rs 2,999 (Winter new stock, Safari suit, Baggy denim balloon-fit).
  The shop has NOT confirmed any of these. Change each one on /admin
  (price_pkr in Supabase) or in Table Editor / SQL — every product's
  price is editable there, and the site shows the new price within
  ~60 seconds, no rebuild. The On Sale 8,500 → 3,500 card is NOT a
  sample — it is the shop's own TikTok sale post, shown honestly with
  no product attached.
- PHOTOS: product images are stills from BNF's OWN TikTok videos for
  each product (downloaded to public/products/<slug>.jpg), except
  winter-new-stock, whose video cover could not be fetched — that one
  uses a generic winter jacket photo (Unsplash photo-1591047139829,
  a brown bomber jacket on a hanger). The stills show the actual
  products on video, but they are video frames, not studio photos —
  swap them for proper product photos when the shop supplies them
  (change the file in public/products/ or the photo_url on /admin).

## Hero rebuild (2026-12-03)
User: the hero "doesn't look like a premium brand website" — picked
"Rebuild hero with a big winter visual".
- One big visible headline: WINTER / ARRIVALS (was: sr-only h1 +
  address eyebrow + bio sentence). Subline: "New winter stock just
  arrived — the China shipment, in store now."
- One big winter visual, dominant: a real still from the shop's own
  pinned TikTok (Winter stock — China shipment, 29.2K views),
  public/hero-winter.jpg (933×1365, from the video's cover frame),
  with a play badge and "Watch on TikTok · 29.2K views" chip, linked
  to the video. No stock photo.
- One clear CTA: "Shop Winter" (primary, opens Shop filtered to
  Winter) + green "Order on WhatsApp" secondary. Third competing
  button (Watch on TikTok) dropped from the hero — the visual itself
  links to the video.
- TikTok follower/like/video stats moved OUT of the hero — they stay
  on the Visit tab and the TikTok tab. The hero no longer leads with
  small-shop follower counts.

## Button sizing (2026-12-03)
User: "some buttons are too big for the mobile screen".
- Base button tap height 52px → 46px, font 16px → 15px, padding
  12px 22px → 11px 18px. Small buttons stay 44px min-height.
- Hero CTAs now sit side-by-side on a 360px phone (155px each at
  360px, 170px at 390px), 46px high, no wrapping, no overflow.
- Visit tab buttons also side-by-side, compact. Product, sheet,
  Order and Visit buttons all share the 46px baseline; every view
  phone-checked at 360px and 390px with zero overflowing buttons.

## Cart (2026-12-03)
User: "yes, add a cart".
- Add to Cart on every product card (outline button, shows "Added ✓"
  for ~1s) and in the product detail sheet (above Order on WhatsApp).
- Header cart icon with a count badge (in the glass header, next to
  the WhatsApp Order button). Tapping it opens the Cart view. The
  footer stays 6 tabs (Home/Shop/Categories/TikTok/Order/Visit) — the
  cart is NOT a 7th tab, so the tab bar still fits at 360px. The
  Order tab also has a "View cart (n items — Rs …)" button.
- Cart view: item thumb, title, unit price, quantity − / + steppers,
  remove, line totals, grand total in Rs. Checkout is WhatsApp only:
  one big green "Order cart on WhatsApp" button sends the whole cart
  in ONE message to 03116471209 (wa.me/923116471209) with each item,
  quantity, price and the total. Per-product Order on WhatsApp kept.
- Cart persists in localStorage ("bnf-cart") across refreshes.
  Empty cart shows an honest empty state with a Shop now button.
- Totals use the site's prices (the samples above). An item with no
  price is flagged under the total ("the shop will confirm those on
  WhatsApp") — currently no product is unpriced.

## Status (2026-12-03, hero logo removed)
- ✅ Hero logo REMOVED (commit 4424236) — hero is text-only now; header logo kept. Built locally clean, phone-checked at 360/390px, pushed to GitHub — live via the Vercel GitHub integration.
- ✅ LIVE VERIFIED 2026-12-03 08:01 UTC: https://bnf-shopping-centre.vercel.app/?v=7 returns 200 and its served HTML contains only src="/logo-transparent.png" (the header logo) — no /logo.png hero image. Local phone check (headless Chromium, production build): hero has no img, header logo present (48px), no sideways scroll at 360/390px, all 6 tabs fit. Screenshot: /tmp/pwcheck/bnf-hero-360.png.
- ⏳ Supabase table: NOT yet created — see "Supabase (one-time setup)".
  The site works fully without it (bundled verified catalogue), and the
  /admin price page shows a clear error until the table exists.

## Hero logo removed (2026-12-03)
User: "remove logo from hero"
- Removed the `<img className="hero-logo" src="/logo.png">` block from the hero in app/AppShell.jsx, plus the now-unused .hero-logo CSS rule in app/globals.css (13 deletions, 2 files).
- Hero now: address eyebrow, tagline, TikTok stats, Shop now / Order on WhatsApp / Watch on TikTok buttons — text only, on the black hero band. No replacement image and no added text "BNF" heading (the header already carries the brand; the sr-only h1 stays for accessibility).
- Header logo UNTOUCHED: public/logo-transparent.png in the header (commit ca4973d) and the /logo.png favicon in layout.jsx both stay.

## Status (2026-12-03, feedback fixes — logo, green WhatsApp, Hot Selling, On Sale)
- ✅ Fixed per the user's feedback (see below), built locally clean, phone-checked at 360/390px, pushed to GitHub — live via the Vercel GitHub integration.
- ✅ LIVE VERIFIED 2026-12-03 07:44 UTC: https://bnf-shopping-centre.vercel.app/?v=5 crawled fresh — Hot Selling in views order (China shipment 29.2K, Winter new stock 17K, Baba tracksuit 11.9K) and On Sale (SALE, 8,500 → 3,500, honest "no product named" note) both render; no "admin" text in the crawled page. Commit 48e3e82.
- ⏳ Supabase table: NOT yet created — see "Supabase (one-time setup)".
  The site works fully without it (bundled verified catalogue), and the
  /admin price page shows a clear error until the table exists.

## Feedback fixes (2026-12-03)
User: "why you added shop admin button on website? white and black were main colors not all locked. whatsapp button should be green, hot selling section, on sale, some emojis only where they are needed thier logo. etc"
1. Admin button REMOVED from the public site — no Admin button, link or tab anywhere visible (the only place it was: the Visit footer). The /admin route still exists as a hidden direct URL only, with no link to it from the site. No login yet — keep the URL private.
2. Colours: black & white stay the MAIN colours; functional colour where needed — WhatsApp buttons green (#25D366, hover #1da851), SALE badge/price red (#d92b2b), Hot Selling flame orange (#ff6a00).
3. WhatsApp green everywhere: header, hero, product cards, product sheet, TikTok Ask price, Order tab, Visit tab, Shop empty state.
4. Hot Selling section on Home, first: the 3 most-watched TikTok items by verified view counts — Winter stock China shipment 29.2K, Winter new stock 17K, Baba tracksuit 11.9K. No invented "best seller" claims.
5. On Sale section on Home: the ONLY verified sale — TikTok video shows 8500 crossed out to 3500, no product named, no currency shown. Shown honestly as "8,500 → 3,500" with the note that no product was named, linked to the sale video (video/7712479945812987157) and a green "Ask what's on sale" WhatsApp button. The 3500 is NOT attached to any product.
6. Emojis: only one 🔥 on the Hot Selling heading; SALE is a red text badge, not an emoji. Everything else stays minimal stroke icons.
7. The shop's own logo (uploaded by the user, public/logo.png, 211×228, black background) is now the header brand and the hero image, on black in both places, at natural aspect ratio — not stretched, recoloured or recreated. Also set as the favicon. No text-only "BNF" in the header any more.
8. Kept: 6 footer tabs, product grid/search/sort/filters, detail sheet, Supabase price setup, no invented prices/products, glass tabs, mobile-first.
- Phone check (local production build, headless Chromium, 360px + 390px): no sideways scroll; 0 admin links and no "admin" text anywhere on the public pages; header logo loads (44px) and hero logo loads (168px); favicon /logo.png; 8 green WhatsApp buttons on Home (computed rgb(37, 211, 102) = #25D366), sheet button green; Hot Selling 3 cards in views order; On Sale card with 8,500/3,500 and the sale-video link; 6 tabs fit, none truncated. Screenshots: /tmp/pwcheck/bnf4-390-hero.png, bnf4-390-hot.png. Live-URL check still needed after the Vercel deploy, with a cache-busting query.

## Status (2026-12-03, web-app redesign)
- ✅ Rebuilt as a web app (see below) and built locally: Next.js 14.2.18, production build clean, no errors.
- ✅ Pushed to GitHub: https://github.com/saadcode45/bnf-shopping-centre — branch `main`
  (commit for this redesign is recorded in the push output; see git log).
- ✅ Live: https://bnf-shopping-centre.vercel.app — commit 5ceada0 auto-deployed via the GitHub integration and verified 2026-12-03 07:34 UTC with a fresh crawl of ?v=4: Home view renders ("9 styles in store", New in — winter, trending products with Price on WhatsApp / Order). The Vercel connector is still blocked by the team-scope 403, so the deployment's Ready state was confirmed from the served page, not from the Vercel dashboard — a live phone-width visual check of the tab bar is still pending (desktop browser only).

## Header logo fix (2026-12-03) — background removed
User: the logo image was not good in the header (black box). Fix:
- `public/logo-transparent.png` (new): the black background cut out with a
  flood-fill from the image edges through dark pixels, feathered edge.
  Only the black BNF text/mark and its soft grey glow highlight remain —
  no black background, no chip, no box. The mark itself was not stretched
  or recoloured. The header shows it at 52px tall on the white glass
  header, so the black text reads clearly (white-on-white would have
  vanished, so the transparent version keeps the mark's own black
  letterforms — no dark header strip was added).
- Header (`app/page.jsx` + `app/globals.css`): img now uses
  `/logo-transparent.png`, 52px, no background fill, no border-radius.
- Hero logo unchanged (still `public/logo.png` on its black hero) —
  the complaint was about the header only.
- Phone check (local production build, headless Chromium): 360px and
  390px screenshots show the header logo with no black box, legible,
  fitting next to the green WhatsApp button, no sideways scroll.
- ⏳ Supabase table: NOT yet created — see "Supabase (one-time setup)".
  The site works fully without it (bundled verified catalogue), and the
  /admin price page shows a clear error until the table exists.

## Web-app redesign (2026-12-03) — from website to mobile web app
The user said the site must feel like a web app, not a website. The
tab bar is now the navigation: one screen per tab, no long article
scroll.
- Six tabs, minimal stroke icon + short label each: Home, Shop,
  Categories, TikTok, Order, Visit. Tapping a tab switches the view
  instantly (0.3s fade/slide transition); the active tab is a black
  pill. Each view is one screen: Home (compact hero + New in winter +
  Trending on TikTok), Shop (search / filters / sort / product grid),
  Categories (10 tiles — tapping one opens it filtered in Shop),
  TikTok (7 drops with Watch + Ask price), Order (3 steps + big
  WhatsApp CTA + quick-order list), Visit (address, WhatsApp, TikTok,
  footer info).
- The glass tab bar is fixed and always visible on every width: on
  mobile it is thumb-friendly at the bottom; on desktop the same bar
  sits centred as a floating pill (600px max), so the navigation never
  changes between devices.
- Product detail sheet is shared by Home, Shop and Order — tap any
  product anywhere and the same sheet opens, with related products.
- Kept from before: black & white minimal only, glass tabs, minimal
  icons, smooth animations, `prefers-reduced-motion` respected,
  price-addable Supabase setup (/admin + `price_pkr`, blank = Price on
  WhatsApp), no invented prices or products, no stock photos as
  product photos.

## Redesign (2026-12-03) — from one-page article to store app
The user said the first version felt like a one-page article website.
The rebuild makes the product grid the site, with the article sections
shrunk to a compact footer area.

What changed:
- Compact hero (was a full-height article hero): name, tagline, TikTok
  stats inline, then straight into the shop.
- Shop first: sticky glass toolbar with search, sort (Featured / Newest /
  Most viewed / Price low→high / high→low / A–Z) and a grid/list density
  toggle; filter chips with live counts (All 9, Winter 2, Sweat Shirts 1,
  Tracksuits 1, Jeans 3, Safari Suits 1, Waistcoats 1, Baba 2, Jackets 0);
  a dense 2-column product grid on mobile (3–4 on desktop).
- Product cards: black tile image area (monogram — no stock photos used
  as product photos), NEW IN / views badges, save-heart (saved in
  localStorage), TikTok chip, category, name, note, price area and a
  full-width Order button.
- Product detail: tap any card for a bottom sheet on mobile / centred
  modal on desktop — bigger tile, price or "Price on WhatsApp", WhatsApp
  order with a prefilled message, Watch on TikTok, and "You may also
  like" related products.
- Shop by category: compact horizontal-scroll tiles; tapping one filters
  the grid above it.
- "Jackets" has no single verified TikTok product yet, so its filter
  shows an honest empty state ("Jackets — in store now… message BNF on
  WhatsApp") instead of an invented product.
- Kept from before: black & white minimal only, frosted-glass sticky
  header, glass bottom tab bar on mobile (Home / Shop / TikTok /
  WhatsApp / Visit, minimal stroke icons, no emoji), smooth animations,
  `prefers-reduced-motion` respected, mobile-first 360–390px, no
  sideways scroll.
- New route: /admin — shop admin (see "Prices" below).

## Inspiration — real premium stores (researched 2026-12-03)
Borrowed patterns, not copied designs:
- **SSENSE** (ssense.com) — stark white grid, uppercase 11px labels,
  tabular prices, separate REFINE and SORT controls instead of one
  hidden menu, one image per product cell, no badges/ratings clutter.
  Borrowed: the dense product index, sort as a first-class control,
  grayscale chrome so the merchandise does the talking.
- **Zara** — right-side sliding filter panel on mobile, favourites
  heart directly on the product card, category shortcuts, grid-density
  controls. Borrowed: heart-on-card, filter chips with counts, grid/list
  toggle.
- **MR PORTER** (mrporter.com) — magazine-led boutique, product pages
  with fabric/fit detail, styling suggestions and "shop the look".
  Borrowed: the product detail view with related/"you may also like"
  products and a fit note ("sizes on WhatsApp" here, never invented).
- **ASOS app** — clean white app, search bar prominent, sliding filter
  panels always within reach, product page with price, video and
  saved items. Borrowed: sticky search + sort toolbar, saved items,
  TikTok video link per product (ASOS's catwalk video equivalent).
- **UNIQLO** (uniqlo.com) — atomic product tile, no shadow, grid-gutter
  separation, bold tabular price, NEW tag, minimal text. Borrowed: the
  plain tile grid, NEW IN tag, price in bold numerals.
- **Farfetch** — dense marketplace grid where volume is the selling
  point, result counts visible. Borrowed: "9 of 9 styles" result count
  and the dense grid itself.

## Prices — how the owner adds a price (no rebuild, no redeploy)
A price is the `price_pkr` column (whole rupees) on a row of
`public.bnf_products`. Leave it NULL and the product shows
"Price on WhatsApp". Set it and the site shows "Rs X,XXX" within
~60 seconds (the catalogue revalidates every 60s).
- Option A — /admin on the live site: open https://bnf-shopping-centre.vercel.app/admin,
  type the price next to the product, tap Save. Same for adding a
  product (name, category, note, TikTok link, price) and for changing
  a name/photo link. Open admin: anyone who finds the link can change
  prices — keep it private; there is no login yet, replace with a
  proper login before sharing the link publicly.
- Option B — Supabase Table Editor: open the bnf_products table, type
  the price in `price_pkr`, save.
- Option C — SQL: `update public.bnf_products set price_pkr = 3500 where slug = 'camofly-sweat-shirts';`
- To remove a price: set `price_pkr` back to NULL.
No price is ever invented by the site. The one sale seen on TikTok
(8500 crossed to 3500, no product named) is deliberately NOT assigned
to any product.

## Supabase (one-time setup)
- Project: `dzqmpwjarunwjskmjzcm` (shared Memora / Dawai project, Mumbai),
  https://dzqmpwjarunwjskmjzcm.supabase.co
- Table: `public.bnf_products` — SQL is ready in
  `supabase/bnf_products.sql` (CREATE TABLE + RLS public-read-only +
  an open owner-edit policy for /admin + INSERTs of the verified rows,
  now with `price_pkr`, `photo_url` and `category` columns).
  If the table was already created from the first version of the file,
  run `supabase/bnf_products_price_admin.sql` instead — it adds the
  three columns and the owner-edit policy.
- To finish: open the Supabase dashboard for that project → SQL Editor →
  paste and run the file. Until then the site uses the bundled catalogue
  and /admin shows a clear "table not created yet" error.
- Could NOT be verified from this VM: supabase.co is unreachable here
  (curl returns 000 while example.com returns 200), so table existence
  and a live admin save are still untested — test them after the SQL run.
- Env vars the Vercel project needs (Production): already set on the
  live project —
  - `NEXT_PUBLIC_SUPABASE_URL=https://dzqmpwjarunwjskmjzcm.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key — same one as the
    Dawai project uses; already in this project's local .env.local>`
  (Local `.env.local` is gitignored and is NOT in the repo.)

## Vercel deploy
- Project `bnf-shopping-centre` (team saad-c6c5) was imported in the
  user's browser on 2026-12-03 and is live at
  https://bnf-shopping-centre.vercel.app. A push to `main` auto-deploys
  through the GitHub integration — no new project was created.
- The Vercel connector was blocked earlier (403, team scope); it was
  NOT retried. If the auto-deploy does not appear, the manual route is:
  open the Vercel dashboard → project → Deployments → check the
  deployment tied to the new commit is Ready, then open the live URL
  with a cache-busting query (e.g. `?v=2`).

## Phone check — PASSED (local production build, headless Chromium)
- 360px and 390px viewports: `scrollWidth == innerWidth` — no sideways
  scroll in every view, with and without the product sheet open.
- 6 tabs fit at 360px: 54px each, none truncated ("Categories" fits);
  59px each at 390px. Active tab is the black pill.
- Tab switching verified live in the browser: Shop → 9 cards;
  Categories → 10 tiles; TikTok → 7 drops; Order → 5 quick-order rows;
  Visit → visit card; Home → 6 cards. Category tap (Baggy Denim)
  opens Shop filtered to Jeans (3 cards). Product sheet opens from
  Home ("Winter new stock", Order on WhatsApp button).
- Desktop (1280px): the same tab bar is visible, centred, 600px wide,
  no sideways scroll. One navigation on both.
- Screenshots (local only, not in repo): /tmp/pwcheck/bnf3-360-home.png,
  /tmp/pwcheck/bnf3-360-shop.png, /tmp/pwcheck/bnf3-desktop.png.
  Check script: /tmp/pwcheck/check-bnf3.js.
- Check-script note: an early run of check-bnf3 reported no switching
  because the script itself forgot to pass the tab label into
  page.evaluate — the app was fine, confirmed by a separate debug run
  and by the fixed script. Live-URL phone check still needed after the
  Vercel deploy, with a cache-busting query.

## Earlier build (2026-12-03, store-app redesign)
- Redesigned as a store app (see below) and built locally: Next.js 14.2.18, production build clean, no errors.
- Pushed to GitHub: https://github.com/saadcode45/bnf-shopping-centre — branch `main`, commit 68aa7b9.
- Live: https://bnf-shopping-centre.vercel.app (project already imported; a push to `main` auto-deploys).
- Phone check passed 360/390px, no sideways scroll; search/filter/detail verified.

## Earlier build (2026-12-03, first version)
- Built locally: Next.js 14.2.18, production build clean.
- Pushed to GitHub: https://github.com/saadcode45/bnf-shopping-centre,
  branch `main`, commit `a2e9d09`.
- Live import done in the user's browser (Google alifaheemlv@gmail.com,
  team saad-c6c5), deployment Ready, env vars saved, page opened with
  ?v=1 and confirmed loading. Vercel showed deployed commit 797715a.
- Premium store-app look, black & white minimal only: frosted-glass
  sticky header, glass cards, floating glass bottom tab bar on mobile,
  fade/slide-in on scroll, hover lift on cards.
- Showcase only: every product said "Price on WhatsApp" and linked to
  wa.me/923116471209. NO prices anywhere on the site. No invented
  products, sizes, colours (except waistcoat 12 colours, verified) or
  testimonials. No stock photos used as product photos.

## Password-reset fix (2026-12-03, live ?v=17)
- Bug: Supabase reset links went to http://localhost:3000 (project Auth Site URL
  was still the localhost default — fixed separately in the Supabase dashboard)
  AND /studio had no recovery handling at all, so even a correct link had
  nowhere to land.
- Fix in lib/studio.js: STUDIO_URL constant
  (https://bnfshoppingcentre.vercel.app/studio); studioRequestPasswordReset()
  sends resetPasswordForEmail(OWNER_EMAIL, { redirectTo: STUDIO_URL });
  studioConsumeRecovery() parses the recovery token from the URL hash
  (the client has detectSessionInUrl: false, so it must be done manually),
  calls setSession, verifies the owner email, then strips the token from the
  URL immediately; studioUpdatePassword() calls updateUser({ password }).
  No password is hardcoded, no token is logged.
- Fix in app/studio/page.jsx: on load, recovery is detected before the normal
  session check; a recovery visit shows a "Set a new password" form (new +
  confirm, min 6 chars) and signs the owner straight into the dashboard on
  success; an expired/invalid token shows a clear error plus a "Send a new
  reset link" button. The login form has a "Forgot password?" link that sends
  the reset email and shows "Check your email — the reset link is valid for
  60 minutes."
- Build clean (Next.js 14). Local check: /studio serves 200 and the built
  studio chunk contains "Forgot password?", "Set a new password", the
  type=recovery handling, updateUser and resetPasswordForEmail. A real reset
  end-to-end was NOT tested (needs the owner's email link) — the owner must
  request a fresh reset link from /studio, since the old localhost link is
  dead.
- Pushed to GitHub main; Vercel auto-deploys to bnfshoppingcentre.

## Studio Home redesign (2026-12-03, live ?v=18)
- Owner asked for a better Home layout with more sections; picked "all of them".
- Layout (app/studio/page.jsx, DashboardTab only): Revenue is now a big black
  hero card on top (large number, paid/delivered count, period label); Profit /
  Orders / Avg order / WhatsApp taps are smaller cards below (2-col on phone,
  4-col on desktop). Black/white minimal kept; green only for WhatsApp, red
  only for sale — same as the rest of Studio.
- Sales chart: plain-div bars, no chart library. Paid orders only, bucketed
  by period (hourly for Today, daily for 7/30 days, monthly for All time).
  With zero orders it shows a flat grey axis plus "No sales in this period
  yet" — never invents sales.
- Recent activity: latest 5 orders (customer, items, status, total) and
  latest 5 WhatsApp taps (product, date), newest first; every row jumps to
  the Orders tab. Honest empty states ("No orders yet", "No WhatsApp taps
  yet — taps are not confirmed sales").
- Quick actions row: + Add product, Record order, Put on sale (jump to the
  right tab), View site (opens the live site in a new tab). No dead buttons.
- Getting started checklist, computed from real data: sample prices still to
  confirm (Rs 1,499–2,999 — flagged as placeholders, never presented as real
  prices), products missing a cost price, products with no photo, shop
  details missing in Settings (WhatsApp/address/hours), first order not yet
  recorded. Each item links to where it is fixed; items clear themselves
  when actually done. The sample-price item is the one exception: no code can
  tell a sample price from a real one, so the owner marks it confirmed by
  hand ("Mark confirmed" saves prices_confirmed=1 in bnf_settings).
- Phone check (local, production build, real DashboardTab with mock data at
  360px and 390px): no sideways scroll, hero/chart/quick actions fit,
  zero overflowing elements, no console errors; with-data and empty states
  both screenshotted and read. One fix from the screenshots: checklist now
  shows friendly labels ("WhatsApp number") instead of raw DB keys.
- NOT checked signed-in on live: the owner password is the user's, so the
  live dashboard was verified only as /studio 200 + new section markers in
  the served JS. Login, recovery flow, Products/Sale/Categories/Orders/
  Settings untouched; no new tables, no /admin.
- Pushed to GitHub main; Vercel auto-deploys to bnfshoppingcentre.

## 2026-12-03 — Sale tab mobile layout fix (live ?v=19, commit 4e44452)
- Bug (real-phone screenshot, Sale tab, 18:35 PKT): "Sale Rs" label overlapped
  the product title, and the sale-price input + On sale toggle + Save pill
  were squeezed into one row against the title. Root cause: .st-row is a
  side-by-side flex row, so title and controls shared one line on a 360px
  phone.
- Fix (Sale tab only, app/studio/products.jsx + app/globals.css): each sale
  row is now .st-row.st-row-sale, stacked — title + "Price Rs X" on their
  own full-width lines, then a divided controls row (Sale Rs + input,
  On sale toggle, Save) that wraps cleanly. Behaviour unchanged
  (sale_price_pkr / is_on_sale save, TikTok-sale note and "0 on sale now"
  count untouched).
- Phone check (local production build, real SaleTab with mock data, real
  Chromium at 360px and 390px): zero overlaps (title vs label/input/
  toggle/Save), controls below the title, Save + input inside the card,
  no sideways scroll (scrollWidth == clientWidth). Screenshot read at 360px.
- Live check (?v=19): /studio 200, home 200, /admin 404; served studio JS
  and CSS contain the new st-row-sale rules (new chunk hashes).
- NOT checked signed-in on live: the Sale tab as the owner sees it still
  needs the owner's phone check. Dashboard Home, Products, Categories,
  Orders, Settings, login/recovery and the public site untouched.
