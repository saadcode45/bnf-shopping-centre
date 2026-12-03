"use client";

import { useEffect, useState } from "react";
import { PRODUCTS, formatPrice } from "../../lib/products";

// Shop admin — BNF Shopping Centre.
// Prices live in Supabase (public.bnf_products, column price_pkr).
// Type a price and tap Save: the site shows it within ~60 seconds,
// with no rebuild and no redeploy. Leave the price blank and the
// product goes back to "Price on WhatsApp".
// This admin is OPEN — anyone who finds this link can change prices.
// Keep the link private. It is low-stakes (prices are reversible from
// the Supabase Table Editor) but it is not a login, and it should be
// replaced with a proper login before the link is shared publicly.

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function sbHeaders() {
  return {
    apikey: SB_KEY,
    Authorization: `Bearer ${SB_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

export default function Admin() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState({});
  const [edits, setEdits] = useState({});
  const [newProduct, setNewProduct] = useState({ title: "", category: "Winter", note: "", tiktok_url: "", price_pkr: "" });

  useEffect(() => {
    if (!SB_URL || !SB_KEY) {
      setError("Supabase is not configured on this site (missing env vars).");
      return;
    }
    fetch(`${SB_URL}/rest/v1/bnf_products?select=*&order=sort_order.asc`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error(`Supabase returned ${r.status} — the bnf_products table probably has not been created yet. Run supabase/bnf_products.sql in the Supabase dashboard SQL editor first.`);
        return r.json();
      })
      .then((data) => {
        setRows(data);
        const e = {};
        for (const r of data) e[r.slug] = { price: r.price_pkr ?? "", title: r.title, tiktok_url: r.tiktok_url || "", photo_url: r.photo_url || "" };
        setEdits(e);
      })
      .catch((e) => setError(e.message));
  }, []);

  const setEdit = (slug, patch) =>
    setEdits((prev) => ({ ...prev, [slug]: { ...prev[slug], ...patch } }));

  const saveRow = async (row) => {
    const edit = edits[row.slug] || {};
    const price = edit.price === "" || edit.price === null ? null : Number(edit.price);
    if (price !== null && (!Number.isFinite(price) || price <= 0)) {
      setStatus(`Price for "${row.title}" must be a whole number of rupees, or blank.`);
      return;
    }
    setSaving((s) => ({ ...s, [row.slug]: true }));
    setStatus("");
    try {
      const res = await fetch(`${SB_URL}/rest/v1/bnf_products?slug=eq.${encodeURIComponent(row.slug)}`, {
        method: "PATCH",
        headers: sbHeaders(),
        body: JSON.stringify({
          price_pkr: price,
          title: edit.title || row.title,
          tiktok_url: edit.tiktok_url || null,
          photo_url: edit.photo_url || null,
        }),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status}). Check the "Owner edit" policy in Supabase.`);
      setStatus(`Saved "${edit.title || row.title}" — ${price ? formatPrice(price) : "Price on WhatsApp"}. Live on the site within ~60 seconds.`);
    } catch (e) {
      setStatus(e.message);
    } finally {
      setSaving((s) => ({ ...s, [row.slug]: false }));
    }
  };

  const addProduct = async () => {
    const title = newProduct.title.trim();
    if (!title) { setStatus("Give the new product a name first."); return; }
    const price = newProduct.price_pkr === "" ? null : Number(newProduct.price_pkr);
    if (price !== null && (!Number.isFinite(price) || price <= 0)) {
      setStatus("Price must be a whole number of rupees, or blank.");
      return;
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `product-${Date.now()}`;
    setStatus("");
    try {
      const res = await fetch(`${SB_URL}/rest/v1/bnf_products`, {
        method: "POST",
        headers: sbHeaders(),
        body: JSON.stringify({
          kind: "drop",
          slug,
          title,
          note: newProduct.note.trim(),
          tile: title.slice(0, 2).toUpperCase(),
          tiktok_url: newProduct.tiktok_url.trim() || null,
          ask: `Salam BNF, I want the ${title}. What is the price?`,
          sort_order: 99,
          category: newProduct.category,
          price_pkr: price,
          active: true,
        }),
      });
      if (!res.ok) throw new Error(`Add failed (${res.status}). Check the "Owner edit" policy in Supabase.`);
      setStatus(`Added "${title}". It will appear in the shop within ~60 seconds.`);
      setNewProduct({ title: "", category: "Winter", note: "", tiktok_url: "", price_pkr: "" });
    } catch (e) {
      setStatus(e.message);
    }
  };

  const shopRows = (rows || []).filter((r) => r.kind !== "category");
  const fallback = rows === null && !error;

  return (
    <main className="admin">
      <div className="container">
        <a className="admin-back" href="/">← Back to shop</a>
        <h1>Shop admin — BNF</h1>
        <p className="admin-lead">
          Add or change a price here and it shows on the site within about a minute — no rebuild, no redeploy.
          Blank price = “Price on WhatsApp”. Only use prices the shop has confirmed.
        </p>
        <p className="admin-warning">
          Keep this link private — anyone who finds it can change prices. There is no login on this page yet.
        </p>
        {status && <p className="admin-status" role="status">{status}</p>}
        {error && (
          <div className="admin-error">
            <p>{error}</p>
            <p>Run <code>supabase/bnf_products.sql</code> once in the Supabase dashboard SQL editor for project <code>dzqmpwjarunwjskmjzcm</code>, then reload this page. Until then the shop uses its built-in catalogue.</p>
          </div>
        )}
        {fallback && <p>Loading products…</p>}
        {!fallback && !error && (
          <>
            <p className="admin-count">{shopRows.length} products in the shop</p>
            <div className="admin-list">
              {shopRows.map((r) => {
                const edit = edits[r.slug] || {};
                return (
                  <div key={r.slug} className="admin-row">
                    <div className="admin-row-main">
                      <label>
                        Product name
                        <input value={edit.title ?? r.title} onChange={(e) => setEdit(r.slug, { title: e.target.value })} />
                      </label>
                      <label>
                        Price (Rs) — blank = Price on WhatsApp
                        <input
                          type="number"
                          min="1"
                          inputMode="numeric"
                          placeholder="e.g. 3500"
                          value={edit.price ?? ""}
                          onChange={(e) => setEdit(r.slug, { price: e.target.value })}
                        />
                      </label>
                      <label>
                        TikTok link
                        <input value={edit.tiktok_url ?? ""} onChange={(e) => setEdit(r.slug, { tiktok_url: e.target.value })} placeholder="https://www.tiktok.com/…" />
                      </label>
                      <label>
                        Photo link (optional)
                        <input value={edit.photo_url ?? ""} onChange={(e) => setEdit(r.slug, { photo_url: e.target.value })} placeholder="https://… (leave blank for the black tile)" />
                      </label>
                      <p className="admin-row-now">
                        Now: {formatPrice(r.price_pkr) || "Price on WhatsApp"} · {r.category || r.kind}
                      </p>
                    </div>
                    <button className="btn btn-black btn-sm" disabled={saving[r.slug]} onClick={() => saveRow(r)}>
                      {saving[r.slug] ? "Saving…" : "Save"}
                    </button>
                  </div>
                );
              })}
            </div>

            <h2>Add a product</h2>
            <div className="admin-row">
              <div className="admin-row-main">
                <label>
                  Product name
                  <input value={newProduct.title} onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })} placeholder="e.g. Black hoodie" />
                </label>
                <label>
                  Category
                  <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}>
                    {["Winter", "Sweat Shirts", "Tracksuits", "Jeans", "Safari Suits", "Waistcoats", "Baba", "Jackets", "Suits", "Casual Shirts"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Note
                  <input value={newProduct.note} onChange={(e) => setNewProduct({ ...newProduct, note: e.target.value })} placeholder="Short line shown under the name" />
                </label>
                <label>
                  TikTok link
                  <input value={newProduct.tiktok_url} onChange={(e) => setNewProduct({ ...newProduct, tiktok_url: e.target.value })} placeholder="https://www.tiktok.com/…" />
                </label>
                <label>
                  Price (Rs) — blank = Price on WhatsApp
                  <input type="number" min="1" inputMode="numeric" placeholder="e.g. 3500" value={newProduct.price_pkr} onChange={(e) => setNewProduct({ ...newProduct, price_pkr: e.target.value })} />
                </label>
              </div>
              <button className="btn btn-black btn-sm" onClick={addProduct}>Add product</button>
            </div>
            <p className="admin-note">
              Built-in catalogue (shown if Supabase is empty): {PRODUCTS.length} verified products. Prices added here only take effect once the Supabase table exists.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
