// Supabase catalogue for BNF Shopping Centre.
// Project: dzqmpwjarunwjskmjzcm (shared Memora / Dawai project, Mumbai
// ap-south-1) — https://dzqmpwjarunwjskmjzcm.supabase.co
// Table: public.bnf_products (see supabase/bnf_products.sql).
// The table must be created once in the Supabase dashboard SQL editor —
// until then this returns null and the site uses the verified bundled
// catalogue in lib/products.js, so the site always works.
// Reads use the publishable anon key only (NEXT_PUBLIC_SUPABASE_ANON_KEY).
// RLS on the table allows anon SELECT only; no writes from the site.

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
    };
  } catch {
    return null;
  }
}
