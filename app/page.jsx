import AppShell from "./AppShell";
import { fetchCatalogue, fetchCategories, fetchSettings, rowToProduct } from "../lib/supabase";
import { PRODUCTS, categories as bundledCategories } from "../lib/products";

// BNF as a web app: AppShell holds the glass header (with the cart
// button), the tab views (Home / Shop / Categories / TikTok / Order /
// Visit / Cart) and the glass tab bar — no long article scroll.
// Catalogue, categories and site settings come from Supabase when the
// dashboard tables are seeded; otherwise the verified bundled
// catalogue is used. Either way the site shows only verified products
// — no invented prices or products. Cost prices are never fetched
// here: they live in an owner-only table the public site cannot read.
export default async function Home() {
  const [live, settings, liveCategories] = await Promise.all([
    fetchCatalogue(),
    fetchSettings(),
    fetchCategories(),
  ]);
  let products = PRODUCTS;
  if (live?.rows?.length) {
    const shopRows = live.rows.filter((r) => r.kind !== "category");
    const mapped = shopRows.map((r) => {
      const fallback = PRODUCTS.find((p) => p.slug === r.slug);
      return rowToProduct(r, fallback);
    });
    if (mapped.length) products = mapped.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }

  const baseCategories = liveCategories?.length ? liveCategories : bundledCategories;
  // A category card opens its filter when a product matches it;
  // "Jackets" keeps its filter even with no single product yet (the
  // verified in-store range — the Shop empty state explains it).
  // Anything else with no products opens "All" instead of a dead end.
  const categories = baseCategories.map((c) => ({
    ...c,
    filter:
      products.some((p) => p.tags.includes(c.filter) || p.category === c.filter) || c.filter === "Jackets"
        ? c.filter
        : "All",
  }));
  const filters = ["All", ...new Set(categories.map((c) => c.filter).filter((f) => f && f !== "All"))];

  return <AppShell products={products} settings={settings} categories={categories} filters={filters} />;
}
