-- BNF Shopping Centre — full dashboard migration
-- Run ONCE in the Supabase dashboard SQL editor for project
-- dzqmpwjarunwjskmjzcm (https://dzqmpwjarunwjskmjzcm.supabase.co).
--
-- This file REPLACES the old open-admin setup. The old /admin page
-- (no login, anyone with the link could change prices) is DELETED from
-- the site, and the old open policy "Owner edit bnf_products"
-- (using(true) — anyone could write) is DROPPED here.
--
-- Security model:
--   * Public site (anon key): SELECT only, active products / categories /
--     settings. Cost prices live in a SEPARATE table
--     (bnf_product_costs) with NO anon policy at all, so no public
--     request can ever read a cost price or a profit figure.
--   * Owner: the signed-in Supabase Auth user whose email is
--     alifaheemlv@gmail.com. All writes require that exact email in the
--     JWT (auth.jwt() ->> 'email'). Anyone else — including any other
--     signed-in user — can read the public catalogue but cannot write.
--   * Order intents (a customer tapping "Order on WhatsApp") are
--     INSERT-only for anon: the public site can record a tap, but can
--     never read intents back. Confirmed orders live in bnf_orders and
--     are owner-only.
--   * The /studio panel itself is a login screen until that owner
--     account signs in. The path is not the security — the login + RLS
--     are. There is NO service-role key in the site code, ever.
--
-- Auth user (do in the Supabase dashboard, NOT in SQL):
--   Authentication > Users > Add user > alifaheemlv@gmail.com, set a
--   strong password, tick "Auto Confirm User". That is the only login.
-- Photo bucket: created below (storage.buckets insert). If the insert
-- is blocked, create a PUBLIC bucket named bnf-product-photos in
-- Storage instead and re-run from the "-- Storage" section.
--
-- Until this runs, the site keeps working on its verified bundled
-- catalogue (lib/products.js) and /studio shows exactly what is
-- missing instead of fake data. Nothing here invents a price, a
-- product, a sale or an order: seeded prices are the SAME samples
-- (Rs 1,499–2,999) the user asked for on 2026-12-03, still flagged as
-- samples the shop must replace. The one verified TikTok sale
-- (8500 crossed to 3500, no product named) is deliberately NOT
-- attached to any product.

-- ============================================================
-- 1. Products (creates if missing, adds dashboard columns if present)
-- ============================================================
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
  price_pkr int check (price_pkr is null or price_pkr > 0),
  photo_url text,
  category text,
  sale_price_pkr int check (sale_price_pkr is null or sale_price_pkr > 0),
  is_on_sale boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bnf_products
  add column if not exists sale_price_pkr int check (sale_price_pkr is null or sale_price_pkr > 0),
  add column if not exists is_on_sale boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

-- Same verified seed as bnf_products.sql (samples flagged there).
insert into public.bnf_products (kind, slug, title, note, views, tiktok_url, ask, sort_order, category, price_pkr, photo_url) values
('winter', 'winter-new-stock', 'Winter new stock', 'New arrivals winter stock — pinned on TikTok', '17K views', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7698724372516769045', 'Salam BNF, I want the new winter stock. What is the price?', 1, 'Winter', 2999, '/products/winter-new-stock.jpg'),
('winter', 'winter-china-shipment', 'Winter stock — China shipment', 'Winter new stock, China shipment arrived — pinned on TikTok', '29.2K views', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7696185891395620148', 'Salam BNF, I want the winter stock from the China shipment. What is the price?', 2, 'Winter', 2499, '/products/winter-china-shipment.jpg'),
('drop', 'camofly-sweat-shirts', 'Camofly sweat shirts', 'Sweat shirts, just in', '', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714943888196226324', 'Salam BNF, I want the Camofly sweat shirts. What is the price?', 3, 'Sweat Shirts', 1999, '/products/camofly-sweat-shirts.jpg'),
('drop', 'safari-suit-elite', 'Safari suit — elite class', 'Safari suits, elite class', '', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714642702993722644', 'Salam BNF, I want the safari suit. What is the price?', 4, 'Safari Suits', 2999, '/products/safari-suit-elite.jpg'),
('drop', 'baba-baggy-jeans', 'Baba baggy jeans', 'Children''s baggy jeans', '', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714582597535386901', 'Salam BNF, I want the Baba baggy jeans. What is the price?', 5, 'Jeans', 1499, '/products/baba-baggy-jeans.jpg'),
('drop', 'baba-tracksuit', 'Baba tracksuit', 'Children''s tracksuit — 11.9K views on TikTok', '11.9K views', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714372115851414804', 'Salam BNF, I want the Baba tracksuit. What is the price?', 6, 'Tracksuits', 1999, '/products/baba-tracksuit.jpg'),
('drop', 'baggy-denim-balloon-fit', 'Baggy denim balloon-fit', 'Baggy denim jeans, balloon fit', '', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713998424533650708', 'Salam BNF, I want the baggy denim balloon-fit jeans. What is the price?', 7, 'Jeans', 2999, '/products/baggy-denim-balloon-fit.jpg'),
('drop', 'baggy-denim', 'Baggy denim', 'Baggy denim jeans', '', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713590294180236565', 'Salam BNF, I want the Baggy denim jeans. What is the price?', 8, 'Jeans', 2499, '/products/baggy-denim.jpg'),
('drop', 'waistcoat-12-colours', 'Waistcoat — 12 colours', 'Waistcoats, new arrivals in 12 colours', '', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713476227503279380', 'Salam BNF, I want the waistcoat. What is the price and which colours are available?', 9, 'Waistcoats', 2499, '/products/waistcoat-12-colours.jpg')
on conflict (slug) do nothing;

-- Category rows kept for back-compat with the old catalogue shape.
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

-- ============================================================
-- 2. Cost prices — SEPARATE table, owner-only, never public
-- ============================================================
create table if not exists public.bnf_product_costs (
  product_slug text primary key,
  cost_price_pkr int not null check (cost_price_pkr > 0),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 3. Categories (editable from the dashboard; drives Shop filters)
-- ============================================================
create table if not exists public.bnf_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  note text not null default '',
  tile text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.bnf_categories (name, note, tile, sort_order) values
('Winter', 'New winter arrivals in store now.', 'WN', 1),
('Sweat Shirts', 'Including Camofly sweat shirts.', 'SS', 2),
('Tracksuits', 'Tracksuits, including Baba tracksuits for kids.', 'TR', 3),
('Safari Suits', 'Elite class safari suits.', 'SF', 4),
('Jeans', 'Baggy denim and balloon-fit jeans.', 'DN', 5),
('Waistcoats', 'New arrivals in 12 colours.', 'WC', 6),
('Jackets', 'Jackets and winter wear in store.', 'JK', 7),
('Suits', 'Suits and formal wear.', 'ST', 8),
('Casual Shirts', 'Casual shirts for everyday wear.', 'SH', 9),
('Baba', 'Baba baggy jeans and tracksuits for children.', 'BB', 10)
on conflict (name) do nothing;

-- ============================================================
-- 4. Orders — confirmed WhatsApp orders, recorded by the owner.
--    items: [{slug, title, qty, price_pkr, cost_price_pkr|null}]
--    total_pkr is computed by the dashboard from items; cost_total_pkr
--    is null when any item has no known cost (profit then "unknown").
-- ============================================================
create table if not exists public.bnf_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null default '',
  customer_phone text not null default '',
  items jsonb not null default '[]'::jsonb,
  total_pkr int not null default 0,
  cost_total_pkr int,
  status text not null default 'new' check (status in ('new', 'paid', 'delivered', 'cancelled')),
  source text not null default 'whatsapp' check (source in ('whatsapp', 'manual')),
  note text not null default '',
  created_at timestamptz not null default now()
);

-- ============================================================
-- 5. Order intents — a customer tapping "Order on WhatsApp" on the
--    public site. NOT a sale: shown separately in the dashboard as
--    "WhatsApp taps (not confirmed sales)".
-- ============================================================
create table if not exists public.bnf_order_intents (
  id uuid primary key default gen_random_uuid(),
  product_slug text,
  product_title text,
  cart_total_pkr int,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 6. Settings — public site content the owner can edit
-- ============================================================
create table if not exists public.bnf_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.bnf_settings (key, value) values
('wa_number', '923116471209'),
('wa_display', '03116471209'),
('address', 'Saddar Bazaar, Layyah Road, Chowk Azam, Layyah'),
('hours', ''),
('hero_eyebrow', 'New in · Saddar Bazaar, Chowk Azam'),
('hero_title_1', 'Winter'),
('hero_title_2', 'Arrivals'),
('hero_sub', 'New winter stock just arrived — the China shipment, in store now.'),
('tiktok_handle', '@bnfshoppingcentre209'),
('announcement', '')
on conflict (key) do nothing;

-- ============================================================
-- 7. Row Level Security — owner-only writes, public read where safe
-- ============================================================
alter table public.bnf_products enable row level security;
alter table public.bnf_product_costs enable row level security;
alter table public.bnf_categories enable row level security;
alter table public.bnf_orders enable row level security;
alter table public.bnf_order_intents enable row level security;
alter table public.bnf_settings enable row level security;

-- DROP the old open policy from bnf_products.sql — anyone could write.
drop policy if exists "Owner edit bnf_products" on public.bnf_products;
drop policy if exists "Public read bnf_products" on public.bnf_products;
drop policy if exists "Owner all bnf_products" on public.bnf_products;
create policy "Public read bnf_products"
  on public.bnf_products for select
  to anon, authenticated
  using (active = true);
create policy "Owner all bnf_products"
  on public.bnf_products for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

-- Costs: NO public policy at all. Only the owner can read or write.
drop policy if exists "Owner all bnf_product_costs" on public.bnf_product_costs;
create policy "Owner all bnf_product_costs"
  on public.bnf_product_costs for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

drop policy if exists "Public read bnf_categories" on public.bnf_categories;
drop policy if exists "Owner all bnf_categories" on public.bnf_categories;
create policy "Public read bnf_categories"
  on public.bnf_categories for select
  to anon, authenticated
  using (true);
create policy "Owner all bnf_categories"
  on public.bnf_categories for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

-- Orders: owner only. No anon access of any kind.
drop policy if exists "Owner all bnf_orders" on public.bnf_orders;
create policy "Owner all bnf_orders"
  on public.bnf_orders for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

-- Intents: anon may INSERT only (record a tap); only the owner reads.
drop policy if exists "Public insert bnf_order_intents" on public.bnf_order_intents;
drop policy if exists "Owner all bnf_order_intents" on public.bnf_order_intents;
create policy "Public insert bnf_order_intents"
  on public.bnf_order_intents for insert
  to anon, authenticated
  with check (true);
create policy "Owner all bnf_order_intents"
  on public.bnf_order_intents for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

drop policy if exists "Public read bnf_settings" on public.bnf_settings;
drop policy if exists "Owner all bnf_settings" on public.bnf_settings;
create policy "Public read bnf_settings"
  on public.bnf_settings for select
  to anon, authenticated
  using (true);
create policy "Owner all bnf_settings"
  on public.bnf_settings for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

-- ============================================================
-- 8. Storage — product photos bucket (public read, owner-only write)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('bnf-product-photos', 'bnf-product-photos', true)
on conflict (id) do nothing;

drop policy if exists "Public read product photos" on storage.objects;
create policy "Public read product photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'bnf-product-photos');

drop policy if exists "Owner write product photos" on storage.objects;
create policy "Owner write product photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'bnf-product-photos'
    and (auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

drop policy if exists "Owner update product photos" on storage.objects;
create policy "Owner update product photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'bnf-product-photos'
    and (auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');

drop policy if exists "Owner delete product photos" on storage.objects;
create policy "Owner delete product photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'bnf-product-photos'
    and (auth.jwt() ->> 'email') = 'alifaheemlv@gmail.com');
