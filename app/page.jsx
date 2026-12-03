import AppShell from "./AppShell";
import { fetchCatalogue, rowToProduct } from "../lib/supabase";
import { PRODUCTS, waGeneral } from "../lib/products";

// BNF as a web app: the header is the app bar, AppShell holds the tab
// views (Home / Shop / Categories / TikTok / Order / Visit) and the
// glass tab bar switches between them — no long article scroll.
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
          <a className="brand brand-logo" href="#top" aria-label="BNF Shopping Centre — home">
            {/* Header logo: background removed (public/logo-transparent.png) —
                only the black BNF text/mark and its soft glow highlight, no
                black box, no chip, no background fill. */}
            <img src="/logo-transparent.png" alt="BNF Shopping Centre" width="211" height="228" />
          </a>
          <a className="btn btn-whatsapp btn-sm header-cta" href={waGeneral}>
            WhatsApp Order
          </a>
        </div>
      </header>

      <AppShell products={products} />
    </>
  );
}
