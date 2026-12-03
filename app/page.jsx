import AppShell from "./AppShell";
import { fetchCatalogue, rowToProduct } from "../lib/supabase";
import { PRODUCTS } from "../lib/products";

// BNF as a web app: AppShell holds the glass header (with the cart
// button), the tab views (Home / Shop / Categories / TikTok / Order /
// Visit / Cart) and the glass tab bar — no long article scroll.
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

  return <AppShell products={products} />;
}
