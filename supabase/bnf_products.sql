-- BNF Shopping Centre catalogue
-- Run once in the Supabase dashboard SQL editor for project
-- dzqmpwjarunwjskmjzcm (https://dzqmpwjarunwjskmjzcm.supabase.co).
-- Until this runs, the site uses its verified bundled catalogue
-- (lib/products.js) — the site works either way.
-- Only verified rows are seeded here: no invented prices, products,
-- sizes or colours.
--
-- SUPERSEDED by supabase/bnf_dashboard.sql (2026-12-03) — run that
-- file instead. It creates this same table PLUS the dashboard tables
-- (categories, orders, settings, costs), the sale columns, and
-- owner-only RLS. This file is kept only as the catalogue seed
-- reference; do NOT run the policy block below on its own.
--
-- PRICES (SAMPLES — user asked for these, 2026-12-03): the seeded
-- price_pkr values (Rs 1,499 / 1,999 / 2,499 / 2,999) are SAMPLES ONLY.
-- The shop has NOT confirmed any of them — they must be replaced in
-- /studio (or in Table Editor) before the site is shown to the shop as
-- final. A price is the `price_pkr` column (whole rupees, e.g. 3500).
-- Leave it NULL and the site shows "Price on WhatsApp". Set it — in
-- Supabase Table Editor, with SQL below, or in /studio — and the site
-- shows "Rs 3,500" within ~60 seconds, with no rebuild and no
-- redeploy. The one sale seen on TikTok (8500 crossed to 3500,
-- no product named) is deliberately NOT seeded as any product's price.
-- PHOTOS: photo_url points at /products/<slug>.jpg — stills from BNF's
-- own TikTok videos for each product (one generic winter jacket photo
-- for winter-new-stock). They stand in until the shop supplies proper
-- product photos; swap the file or the URL to change one.

create table if not exists public.bnf_products (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('winter', 'drop', 'category')),
  slug text not null unique,
  title text not null,
  note text not null default '',
  tile text not null default '',
  views text not null default '',
  tiktok_url text,
  ask text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  -- Price + merchandising, added in the store-app redesign (2026-12-03).
  price_pkr int check (price_pkr is null or price_pkr > 0),
  photo_url text,
  category text,
  created_at timestamptz not null default now()
);

alter table public.bnf_products enable row level security;

drop policy if exists "Public read bnf_products" on public.bnf_products;
create policy "Public read bnf_products"
  on public.bnf_products for select
  to anon, authenticated
  using (active = true);

-- Writes are owner-only (Supabase Auth, alifaheemlv@gmail.com) via
-- /studio. The old open policy that let anyone write is gone — see
-- supabase/bnf_dashboard.sql for the owner-only policy. Do NOT
-- re-add an open policy here.
drop policy if exists "Owner edit bnf_products" on public.bnf_products;
drop policy if exists "Owner all bnf_products" on public.bnf_products;
create policy "Owner all bnf_products"
  on public.bnf_products for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

-- Winter new arrivals (pinned TikTok videos)
insert into public.bnf_products (kind, slug, title, note, views, tiktok_url, ask, sort_order, category, price_pkr, photo_url) values
('winter', 'winter-new-stock', 'Winter new stock', 'New arrivals winter stock — pinned on TikTok', '17K views', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7698724372516769045', 'Salam BNF, I want the new winter stock. What is the price?', 1, 'Winter', 2999, '/products/winter-new-stock.jpg'),
('winter', 'winter-china-shipment', 'Winter stock — China shipment', 'Winter new stock, China shipment arrived — pinned on TikTok', '29.2K views', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7696185891395620148', 'Salam BNF, I want the winter stock from the China shipment. What is the price?', 2, 'Winter', 2499, '/products/winter-china-shipment.jpg')
on conflict (slug) do nothing;

-- Latest drops (TikTok videos)
insert into public.bnf_products (kind, slug, title, note, tiktok_url, ask, sort_order, category, price_pkr, photo_url) values
('drop', 'camofly-sweat-shirts', 'Camofly sweat shirts', 'Sweat shirts, just in', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714943888196226324', 'Salam BNF, I want the Camofly sweat shirts. What is the price?', 1, 'Sweat Shirts', 1999, '/products/camofly-sweat-shirts.jpg'),
('drop', 'safari-suit-elite', 'Safari suit — elite class', 'Safari suits', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714642702993722644', 'Salam BNF, I want the safari suit. What is the price?', 2, 'Safari Suits', 2999, '/products/safari-suit-elite.jpg'),
('drop', 'baba-baggy-jeans', 'Baba baggy jeans', 'Children''s baggy jeans', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714582597535386901', 'Salam BNF, I want the Baba baggy jeans. What is the price?', 3, 'Jeans', 1499, '/products/baba-baggy-jeans.jpg'),
('drop', 'baba-tracksuit', 'Baba tracksuit', 'Children''s tracksuit — 11.9K views on TikTok', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714372115851414804', 'Salam BNF, I want the Baba tracksuit. What is the price?', 4, 'Tracksuits', 1999, '/products/baba-tracksuit.jpg'),
('drop', 'baggy-denim-balloon-fit', 'Baggy denim balloon-fit', 'Baggy denim jeans, balloon fit', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713998424533650708', 'Salam BNF, I want the baggy denim balloon-fit jeans. What is the price?', 5, 'Jeans', 2999, '/products/baggy-denim-balloon-fit.jpg'),
('drop', 'baggy-denim', 'Baggy denim', 'Baggy denim jeans', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713590294180236565', 'Salam BNF, I want the baggy denim jeans. What is the price?', 6, 'Jeans', 2499, '/products/baggy-denim.jpg'),
('drop', 'waistcoat-12-colours', 'Waistcoat — 12 colours', 'Waistcoats, new arrivals in 12 colours', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713476227503279380', 'Salam BNF, I want the waistcoat. What is the price and which colours are available?', 7, 'Waistcoats', 2499, '/products/waistcoat-12-colours.jpg')
on conflict (slug) do nothing;

-- Categories
insert into public.bnf_products (kind, slug, title, note, tile, ask, sort_order, category) values
('category', 'cat-winter-stock', 'Winter Stock', 'New winter arrivals in store now.', 'WN', 'Salam BNF, I want to see the Winter Stock. What is the price?', 1, 'Winter'),
('category', 'cat-sweat-shirts', 'Sweat Shirts', 'Including Camofly sweat shirts.', 'SS', 'Salam BNF, I want to see the Sweat Shirts. What is the price?', 2, 'Sweat Shirts'),
('category', 'cat-tracksuits', 'Tracksuits', 'Tracksuits, including Baba tracksuits for kids.', 'TR', 'Salam BNF, I want to see the Tracksuits. What is the price?', 3, 'Tracksuits'),
('category', 'cat-safari-suits', 'Safari Suits', 'Elite class safari suits.', 'SF', 'Salam BNF, I want to see the Safari Suits. What is the price?', 4, 'Safari Suits'),
('category', 'cat-baggy-denim', 'Baggy Denim', 'Baggy denim and balloon-fit jeans.', 'DN', 'Salam BNF, I want to see the Baggy Denim. What is the price?', 5, 'Jeans'),
('category', 'cat-waistcoats', 'Waistcoats', 'New arrivals in 12 colours.', 'WC', 'Salam BNF, I want to see the Waistcoats. What is the price?', 6, 'Waistcoats'),
('category', 'cat-jackets', 'Jackets', 'Jackets and winter wear.', 'JK', 'Salam BNF, I want to see the Jackets. What is the price?', 7, 'Jackets'),
('category', 'cat-suits', 'Suits', 'Suits and formal wear.', 'ST', 'Salam BNF, I want to see the Suits. What is the price?', 8, 'Suits'),
('category', 'cat-casual-shirts', 'Casual Shirts', 'Casual shirts for everyday wear.', 'SH', 'Salam BNF, I want to see the Casual Shirts. What is the price?', 9, 'Casual Shirts'),
('category', 'cat-baba-kids', 'Baba — Kids', 'Baba baggy jeans and tracksuits for children.', 'BB', 'Salam BNF, I want to see the Baba kids range. What is the price?', 10, 'Baba')
on conflict (slug) do nothing;

-- How the owner adds a price (no rebuild, no redeploy):
--   Option A — Table Editor: open the bnf_products table, find the row,
--     type the price in `price_pkr` (whole rupees, e.g. 3500), save.
--     The site shows it within ~60 seconds.
--   Option B — SQL:  update public.bnf_products
--     set price_pkr = 3500 where slug = 'camofly-sweat-shirts';
--   Option C — /studio: sign in as the owner, open Products, type
--     the price next to the product, tap Save. Same effect, same 60
--     seconds.
--   To remove a price again: set price_pkr back to NULL and the
--   product goes back to "Price on WhatsApp".
