// BNF Studio — the owner-only dashboard client.
// Security: this uses ONLY the publishable anon key (the same key the
// public site already ships). There is no service-role key anywhere in
// this repo. Writes are allowed only because Row Level Security on the
// Supabase tables checks the signed-in user's email in the JWT —
// only alifaheemlv@gmail.com can write. Anyone else (including any
// other signed-in user) gets a 403 from the database, even if they
// open /studio and call these helpers by hand.
//
// Cost prices live in a separate table (bnf_product_costs) with NO
// public policy at all, so they are never readable without the owner
// session. The public site never imports this file.

import { createClient } from "@supabase/supabase-js";

export const OWNER_EMAIL = "alifaheemlv@gmail.com";
export const PHOTO_BUCKET = "bnf-product-photos";

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const studioConfigured = Boolean(SB_URL && SB_KEY);

let client = null;
export function getStudioClient() {
  if (!client) {
    if (!studioConfigured) return null;
    client = createClient(SB_URL, SB_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
  }
  return client;
}

export async function studioSignIn(email, password) {
  const sb = getStudioClient();
  if (!sb) return { error: "Supabase is not configured on this site (missing env vars)." };
  const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { error: error.message };
  if (data?.user?.email?.toLowerCase() !== OWNER_EMAIL) {
    await sb.auth.signOut();
    return { error: "This account is not the shop owner. Only the owner account can open the studio." };
  }
  return { user: data.user };
}

export async function studioSignOut() {
  const sb = getStudioClient();
  if (sb) await sb.auth.signOut();
}

export async function studioSession() {
  const sb = getStudioClient();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  const user = data?.session?.user || null;
  if (!user || user.email?.toLowerCase() !== OWNER_EMAIL) return null;
  return user;
}

// Probe which dashboard tables exist (RLS errors vs missing-table
// errors are different: a missing table is a setup step, not a login
// failure). Returns { tableName: "ok" | "missing" | "denied" | "error" }.
export async function studioSetupStatus() {
  const sb = getStudioClient();
  const status = {};
  if (!sb) return status;
  const probes = [
    ["products", "bnf_products", "slug"],
    ["categories", "bnf_categories", "id"],
    ["orders", "bnf_orders", "id"],
    ["intents", "bnf_order_intents", "id"],
    ["settings", "bnf_settings", "key"],
    ["costs", "bnf_product_costs", "product_slug"],
  ];
  for (const [name, table, col] of probes) {
    const { error } = await sb.from(table).select(col).limit(1);
    if (!error) status[name] = "ok";
    else if (error.code === "42P01" || /relation .* does not exist/i.test(error.message || "")) status[name] = "missing";
    else if (error.code === "42501" || /permission denied|row-level security/i.test(error.message || "")) status[name] = "denied";
    else status[name] = "error";
  }
  // Storage bucket: list the bucket root; a missing bucket errors.
  const { error: bErr } = await sb.storage.from(PHOTO_BUCKET).list("", { limit: 1 });
  status.photos = !bErr ? "ok" : /not found|does not exist/i.test(bErr.message || "") ? "missing" : "error";
  return status;
}

export function slugify(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Upload a product photo to Supabase Storage. Returns the public URL,
// or { error } when the bucket does not exist yet (the dashboard then
// tells the owner the exact step instead of failing silently).
export async function uploadProductPhoto(slug, file) {
  const sb = getStudioClient();
  if (!sb) return { error: "Supabase is not configured." };
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `products/${slug}-${Date.now()}.${ext}`;
  const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: true,
    contentType: file.type || undefined,
  });
  if (error) return { error: error.message };
  const { data } = sb.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  return { url: data?.publicUrl || null };
}
