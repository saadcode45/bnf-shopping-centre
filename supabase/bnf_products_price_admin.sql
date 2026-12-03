-- Migration for an existing bnf_products table (created from the first
-- version of supabase/bnf_products.sql, before prices existed).
-- Run this in the Supabase dashboard SQL editor for project
-- dzqmpwjarunwjskmjzcm if the table already exists. If you are running
-- the full bnf_products.sql for the first time, you do NOT need this
-- file — the columns and policy are already in there.
--
-- What it does:
--   1. Adds price_pkr (whole rupees, NULL = "Price on WhatsApp"),
--      photo_url (optional image link) and category (filter key).
--   2. Adds the open owner-edit policy used by the site's /admin page.
--      It is OPEN: anyone who finds /admin can change prices. Keep the
--      link private and replace it with a proper login later.

alter table public.bnf_products
  add column if not exists price_pkr int check (price_pkr is null or price_pkr > 0),
  add column if not exists photo_url text,
  add column if not exists category text;

drop policy if exists "Owner edit bnf_products" on public.bnf_products;
create policy "Owner edit bnf_products"
  on public.bnf_products for all
  to anon, authenticated
  using (true)
  with check (true);

-- Example: give one product a price (only use a price the shop confirmed).
-- update public.bnf_products set price_pkr = 3500 where slug = 'camofly-sweat-shirts';
