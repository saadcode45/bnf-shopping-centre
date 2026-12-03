// Bundled verified catalogue for BNF Shopping Centre.
// Source: TikTok @bnfshoppingcentre209, checked 2026-12-02 in the user's
// signed-in browser, plus the shop's earlier record (suits, casual shirts,
// Summer/Winter collection). NO invented prices, products, sizes or colours.
// Used as the fallback when the Supabase bnf_products table is not yet
// seeded — see lib/supabase.js and supabase/bnf_products.sql.

export const WA_NUMBER = "923116471209";
export const WA_DISPLAY = "03116471209";
export const TIKTOK = "https://www.tiktok.com/@bnfshoppingcentre209";

export function waLink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const waGeneral = waLink(
  "Salam BNF Shopping Centre, I want to order. Please share prices."
);

export const winterVideos = [
  {
    title: "Winter new stock",
    note: "New arrivals winter stock — pinned on TikTok",
    views: "17K views",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7698724372516769045",
    ask: "Salam BNF, I want the new winter stock. What is the price?",
  },
  {
    title: "Winter stock — China shipment",
    note: "Winter new stock, China shipment arrived — pinned on TikTok",
    views: "29.2K views",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7696185891395620148",
    ask: "Salam BNF, I want the winter stock from the China shipment. What is the price?",
  },
];

export const latestDrops = [
  {
    title: "Camofly sweat shirts",
    note: "Sweat shirts, just in",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714943888196226324",
    ask: "Salam BNF, I want the Camofly sweat shirts. What is the price?",
  },
  {
    title: "Safari suit — elite class",
    note: "Safari suits",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714642702993722644",
    ask: "Salam BNF, I want the safari suit. What is the price?",
  },
  {
    title: "Baba baggy jeans",
    note: "Children's baggy jeans",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714582597535386901",
    ask: "Salam BNF, I want the Baba baggy jeans. What is the price?",
  },
  {
    title: "Baba tracksuit",
    note: "Children's tracksuit — 11.9K views on TikTok",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7714372115851414804",
    ask: "Salam BNF, I want the Baba tracksuit. What is the price?",
  },
  {
    title: "Baggy denim balloon-fit",
    note: "Baggy denim jeans, balloon fit",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7713998424533650708",
    ask: "Salam BNF, I want the baggy denim balloon-fit jeans. What is the price?",
  },
  {
    title: "Baggy denim",
    note: "Baggy denim jeans",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7713590294180236565",
    ask: "Salam BNF, I want the baggy denim jeans. What is the price?",
  },
  {
    title: "Waistcoat — 12 colours",
    note: "Waistcoats, new arrivals in 12 colours",
    url: "https://www.tiktok.com/@bnfshoppingcentre209/video/7713476227503279380",
    ask: "Salam BNF, I want the waistcoat. What is the price and which colours are available?",
  },
];

export const categories = [
  { tile: "WN", name: "Winter Stock", note: "New winter arrivals in store now." },
  { tile: "SS", name: "Sweat Shirts", note: "Including Camofly sweat shirts." },
  { tile: "TR", name: "Tracksuits", note: "Tracksuits, including Baba tracksuits for kids." },
  { tile: "SF", name: "Safari Suits", note: "Elite class safari suits." },
  { tile: "DN", name: "Baggy Denim", note: "Baggy denim and balloon-fit jeans." },
  { tile: "WC", name: "Waistcoats", note: "New arrivals in 12 colours." },
  { tile: "JK", name: "Jackets", note: "Jackets and winter wear." },
  { tile: "ST", name: "Suits", note: "Suits and formal wear." },
  { tile: "SH", name: "Casual Shirts", note: "Casual shirts for everyday wear." },
  { tile: "BB", name: "Baba — Kids", note: "Baba baggy jeans and tracksuits for children." },
];
