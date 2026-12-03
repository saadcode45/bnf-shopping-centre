// Supabase catalogue for BNF Shopping Centre.
// Project: dzqmpwjarunwjskmjzcm (shared Memora / Dawai project, Mumbai
// ap-south-1) — https://dzqmpwjarunwjskmjzcm.supabase.co
// Tables: public.bnf_products, bnf_categories, bnf_settings
// (see supabase/bnf_dashboard.sql — run it once in the SQL editor).
// Until the tables exist this returns null and the site uses the
// verified bundled catalogue in lib/products.js, so the site always
// works. Reads use the publishable anon key only
// (NEXT_PUBLIC_SUPABASE_ANON_KEY). RLS allows anon SELECT on public
// fields only; cost prices live in a separate owner-only table and
// are never read here. Writes go through the owner-only /studio
// dashboard — there is no open admin any more.
//
// Price flow: a price is just the `price_pkr` column on a row. Set it
// in Supabase (or in /studio) and the site shows "Rs X,XXX" within
// ~60s (revalidate: 60). Leave it empty and the product shows
// "Price on WhatsApp". A sale price (`sale_price_pkr` + `is_on_sale`)
// shows with the old price crossed out. No price is ever invented
// by the site.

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
    sale_price_pkr: r.sale_price_pkr ?? base.sale_price_pkr ?? null,
    is_on_sale: Boolean(r.is_on_sale ?? base.is_on_sale ?? false),
    photo_url: r.photo_url || base.photo_url || null,
    tiktok_url: r.tiktok_url || base.tiktok_url || null,
    ask: r.ask || base.ask || `Salam BNF, I want the ${r.title}. What is the price?`,
    sort_order: r.sort_order ?? base.sort_order ?? 0,
  };
}

// Public site settings (WhatsApp number, address, hero text), edited
// in /studio. Returns a key->value map, or null when the table is
// missing — the site then uses the bundled values.
export async function fetchSettings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url}/rest/v1/bnf_settings?select=key,value`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const map = {};
    for (const r of rows) map[r.key] = r.value;
    return map;
  } catch {
    return null;
  }
}

// Editable categories (drives the Shop filter chips). Returns rows
// shaped like lib/products.js `categories`, or null when missing.
export async function fetchCategories() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(
      `${url}/rest/v1/bnf_categories?select=*&order=sort_order.asc`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
        next: { revalidate: 60 },
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map((r) => ({
      tile: r.tile || (r.name || "BN").slice(0, 2).toUpperCase(),
      name: r.name,
      note: r.note || "",
      filter: r.name,
    }));
  } catch {
    return null;
  }
}

// Record a "WhatsApp tap" — a customer tapping Order on WhatsApp.
// Fire-and-forget: never blocks navigation, never throws, and never
// counts as a sale. The intents table is INSERT-only for anon, so the
// public site can record a tap but can never read intents back.
export async function logOrderIntent({ slug = null, title = null, total = null } = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    await fetch(`${url}/rest/v1/bnf_order_intents`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        product_slug: slug,
        product_title: title,
        cart_total_pkr: total === null || total === undefined ? null : Math.round(Number(total)) || null,
      }),
    });
  } catch {
    // Intents are best-effort only.
  }
}
