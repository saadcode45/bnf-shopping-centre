// Bundled verified catalogue for BNF Shopping Centre.
// Source: TikTok @bnfshoppingcentre209, checked 2026-12-02 in the user's
// signed-in browser, plus the shop's earlier record (suits, casual shirts,
// Summer/Winter collection). NO invented prices, products, sizes or colours.
// Used as the fallback when the Supabase bnf_products table is not yet
// seeded — see lib/supabase.js and supabase/bnf_products.sql.
//
// SAMPLE PRICES + SAMPLE IMAGES (user asked for these, 2026-12-03):
// Every product now carries a price_pkr (Rs 1,499 / 1,999 / 2,499 /
// 2,999, varied) and a photo_url. These are SAMPLES ONLY — the shop
// has NOT confirmed any of these prices, and the photos are stills
// from BNF's own TikTok videos (one generic winter jacket photo for
// winter-new-stock, whose video cover could not be fetched). They
// MUST be replaced/confirmed in /studio (or in Supabase) before the
// site is shown to the shop as final. A null price renders as
// "Price on WhatsApp".

export const WA_NUMBER = "923116471209";
export const WA_DISPLAY = "03116471209";
export const TIKTOK = "https://www.tiktok.com/@bnfshoppingcentre209";

// The ONLY verified sale on the shop's TikTok (video 6 days ago, checked
// 2026-12-02): the caption shows 8500 crossed out and 3500, with NO
// product named and no currency shown. Never attach this price to a
// specific product — it is a sale announcement only.
export const SALE_VIDEO_URL =
  "https://www.tiktok.com/@bnfshoppingcentre209/video/7712479945812987157";
export const SALE_ASK =
  "Salam BNF, I saw the sale on TikTok (8500 crossed out, now 3500). Which items are on sale?";

export function waLink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const waGeneral = waLink(
  "Salam BNF Shopping Centre, I want to order. Please share prices."
);

export function formatPrice(pricePkr) {
  if (pricePkr === null || pricePkr === undefined || pricePkr === "") return null;
  const n = Number(pricePkr);
  if (!Number.isFinite(n) || n <= 0) return null;
  return `Rs ${n.toLocaleString("en-PK")}`;
}

// The price a customer actually pays: the sale price when the product
// is on sale, otherwise the regular price. Cost price is never part
// of the public product shape — it lives in bnf_product_costs,
// owner-only, and is never sent to the public site.
export function effectivePrice(p) {
  if (!p) return null;
  if (p.is_on_sale && p.sale_price_pkr) return Number(p.sale_price_pkr);
  return p.price_pkr ?? null;
}

// One product per verified TikTok item. `category` is the filter key,
// `tags` are extra filters (e.g. Baba). `tile` is the monogram shown in
// the product image area — no stock photos are used as product photos.
export const PRODUCTS = [
  {
    slug: "winter-new-stock",
    title: "Winter new stock",
    category: "Winter",
    tags: ["Winter"],
    note: "New arrivals winter stock — pinned on TikTok",
    tile: "WN",
    views: "17K views",
    viewsNum: 17000,
    isNew: true,
    price_pkr: 2999,
    photo_url: "/products/winter-new-stock.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7698724372516769045",
    ask: "Salam BNF, I want the new winter stock. What is the price?",
    sort_order: 1,
  },
  {
    slug: "winter-china-shipment",
    title: "Winter stock — China shipment",
    category: "Winter",
    tags: ["Winter"],
    note: "Winter new stock, China shipment arrived — pinned on TikTok",
    tile: "WN",
    views: "29.2K views",
    viewsNum: 29200,
    isNew: true,
    price_pkr: 2499,
    photo_url: "/products/winter-china-shipment.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7696185891395620148",
    ask: "Salam BNF, I want the winter stock from the China shipment. What is the price?",
    sort_order: 2,
  },
  {
    slug: "camofly-sweat-shirts",
    title: "Camofly sweat shirts",
    category: "Sweat Shirts",
    tags: ["Sweat Shirts"],
    note: "Sweat shirts, just in",
    tile: "CS",
    views: "",
    viewsNum: 0,
    isNew: false,
    price_pkr: 1999,
    photo_url: "/products/camofly-sweat-shirts.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714943888196226324",
    ask: "Salam BNF, I want the Camofly sweat shirts. What is the price?",
    sort_order: 3,
  },
  {
    slug: "safari-suit-elite",
    title: "Safari suit — elite class",
    category: "Safari Suits",
    tags: ["Safari Suits"],
    note: "Safari suits, elite class",
    tile: "SF",
    views: "",
    viewsNum: 0,
    isNew: false,
    price_pkr: 2999,
    photo_url: "/products/safari-suit-elite.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714642702993722644",
    ask: "Salam BNF, I want the safari suit. What is the price?",
    sort_order: 4,
  },
  {
    slug: "baba-baggy-jeans",
    title: "Baba baggy jeans",
    category: "Jeans",
    tags: ["Jeans", "Baba"],
    note: "Children's baggy jeans",
    tile: "BJ",
    views: "",
    viewsNum: 0,
    isNew: false,
    price_pkr: 1499,
    photo_url: "/products/baba-baggy-jeans.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714582597535386901",
    ask: "Salam BNF, I want the Baba baggy jeans. What is the price?",
    sort_order: 5,
  },
  {
    slug: "baba-tracksuit",
    title: "Baba tracksuit",
    category: "Tracksuits",
    tags: ["Tracksuits", "Baba"],
    note: "Children's tracksuit — 11.9K views on TikTok",
    tile: "BT",
    views: "11.9K views",
    viewsNum: 11900,
    isNew: false,
    price_pkr: 1999,
    photo_url: "/products/baba-tracksuit.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714372115851414804",
    ask: "Salam BNF, I want the Baba tracksuit. What is the price?",
    sort_order: 6,
  },
  {
    slug: "baggy-denim-balloon-fit",
    title: "Baggy denim balloon-fit",
    category: "Jeans",
    tags: ["Jeans"],
    note: "Baggy denim jeans, balloon fit",
    tile: "BD",
    views: "",
    viewsNum: 0,
    isNew: false,
    price_pkr: 2999,
    photo_url: "/products/baggy-denim-balloon-fit.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7713998424533650708",
    ask: "Salam BNF, I want the baggy denim balloon-fit jeans. What is the price?",
    sort_order: 7,
  },
  {
    slug: "baggy-denim",
    title: "Baggy denim",
    category: "Jeans",
    tags: ["Jeans"],
    note: "Baggy denim jeans",
    tile: "BD",
    views: "",
    viewsNum: 0,
    isNew: false,
    price_pkr: 2499,
    photo_url: "/products/baggy-denim.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7713590294180236565",
    ask: "Salam BNF, I want the baggy denim jeans. What is the price?",
    sort_order: 8,
  },
  {
    slug: "waistcoat-12-colours",
    title: "Waistcoat — 12 colours",
    category: "Waistcoats",
    tags: ["Waistcoats"],
    note: "Waistcoats, new arrivals in 12 colours",
    tile: "WC",
    views: "",
    viewsNum: 0,
    isNew: false,
    price_pkr: 2499,
    photo_url: "/products/waistcoat-12-colours.jpg",
    tiktok_url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7713476227503279380",
    ask: "Salam BNF, I want the waistcoat. What is the price and which colours are available?",
    sort_order: 9,
  },
];

// Filter chips shown above the product grid. Counts are computed live.
// "Jackets" has no single verified TikTok product yet — it is a verified
// in-store range, so tapping it shows the honest empty state with a
// WhatsApp CTA instead of an invented product.
export const FILTERS = [
  "All",
  "Winter",
  "Sweat Shirts",
  "Tracksuits",
  "Jeans",
  "Safari Suits",
  "Waistcoats",
  "Baba",
  "Jackets",
];

export function matchesFilter(product, filter) {
  if (filter === "All") return true;
  return product.tags.includes(filter) || product.category === filter;
}

// Shop-by-category ranges (verified as in-store ranges, not single
// products). Tapping one filters the grid, or opens WhatsApp when the
// range has no single product yet.
export const categories = [
  { tile: "WN", name: "Winter Stock", note: "New winter arrivals in store now.", filter: "Winter" },
  { tile: "SS", name: "Sweat Shirts", note: "Including Camofly sweat shirts.", filter: "Sweat Shirts" },
  { tile: "TR", name: "Tracksuits", note: "Tracksuits, including Baba tracksuits for kids.", filter: "Tracksuits" },
  { tile: "SF", name: "Safari Suits", note: "Elite class safari suits.", filter: "Safari Suits" },
  { tile: "DN", name: "Baggy Denim", note: "Baggy denim and balloon-fit jeans.", filter: "Jeans" },
  { tile: "WC", name: "Waistcoats", note: "New arrivals in 12 colours.", filter: "Waistcoats" },
  { tile: "JK", name: "Jackets", note: "Jackets and winter wear in store.", filter: "Jackets" },
  { tile: "ST", name: "Suits", note: "Suits and formal wear.", filter: "All" },
  { tile: "SH", name: "Casual Shirts", note: "Casual shirts for everyday wear.", filter: "All" },
  { tile: "BB", name: "Baba — Kids", note: "Baba baggy jeans and tracksuits for children.", filter: "Baba" },
];

// Back-compat exports for the old article sections (kept for reference).
export const winterVideos = PRODUCTS.filter((p) => p.category === "Winter").map((p) => ({
  title: p.title, note: p.note, views: p.views, url: p.tiktok_url, ask: p.ask,
}));
export const latestDrops = PRODUCTS.filter((p) => p.category !== "Winter").map((p) => ({
  title: p.title, note: p.note, url: p.tiktok_url, ask: p.ask,
}));
