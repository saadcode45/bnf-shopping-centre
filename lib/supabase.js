// Supabase catalogue for BNF Shopping Centre.
// Project: dzqmpwjarunwjskmjzcm (shared Memora / Dawai project, Mumbai
// ap-south-1) — https://dzqmpwjarunwjskmjzcm.supabase.co
// Table: public.bnf_products (see supabase/bnf_products.sql).
// The table must be created once in the Supabase dashboard SQL editor —
// until then this returns null and the site uses the verified bundled
// catalogue in lib/products.js, so the site always works.
// Reads use the publishable anon key only (NEXT_PUBLIC_SUPABASE_ANON_KEY).
// RLS allows anon SELECT; writes go through /admin (see
// supabase/bnf_products_price_admin.sql) — keep the admin link private.
//
// Price flow: a price is just the `price_pkr` column on a row. Set it in
// Supabase (or on /admin) and the site shows "Rs X,XXX" within ~60s
// (revalidate: 60). Leave it empty and the product shows
// "Price on WhatsApp". No price is ever invented by the site.

export async function fetchCatalogue() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(
      `${url}/rest/v1/bnf_products?select=*&active=eq.true&order=sort_order.asc`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          Accept: "application/json",
        },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return {
      winter: rows.filter((r) => r.kind === "winter"),
      drops: rows.filter((r) => r.kind === "drop"),
      categories: rows.filter((r) => r.kind === "category"),
      rows,
    };
  } catch {
    return null;
  }
}

// Map a Supabase row onto the unified product shape in lib/products.js.
export function rowToProduct(r, fallback) {
  const base = fallback || {};
  return {
    slug: r.slug,
    title: r.title,
    category: r.category || base.category || "Winter",
    tags: r.category ? [r.category] : base.tags || [],
    note: r.note || base.note || "",
    tile: r.tile || base.tile || (r.title || "").slice(0, 2).toUpperCase(),
    views: r.views || base.views || "",
    viewsNum: base.viewsNum || 0,
    isNew: r.kind === "winter" || base.isNew || false,
    price_pkr: r.price_pkr ?? base.price_pkr ?? null,
    photo_url: r.photo_url || base.photo_url || null,
    tiktok_url: r.tiktok_url || base.tiktok_url || null,
    ask: r.ask || base.ask || `Salam BNF, I want the ${r.title}. What is the price?`,
    sort_order: r.sort_order ?? base.sort_order ?? 0,
  };
}
