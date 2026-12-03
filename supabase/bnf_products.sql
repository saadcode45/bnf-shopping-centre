-- BNF Shopping Centre catalogue
-- Run once in the Supabase dashboard SQL editor for project
-- dzqmpwjarunwjskmjzcm (https://dzqmpwjarunwjskmjzcm.supabase.co).
-- Until this runs, the site uses its verified bundled catalogue
-- (lib/products.js) — the site works either way.
-- Only verified rows are seeded here: no invented prices, products,
-- sizes or colours. Prices are NOT stored here — price on WhatsApp.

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
  created_at timestamptz not null default now()
);

alter table public.bnf_products enable row level security;

drop policy if exists "Public read bnf_products" on public.bnf_products;
create policy "Public read bnf_products"
  on public.bnf_products for select
  to anon, authenticated
  using (active = true);

-- Winter new arrivals (pinned TikTok videos)
insert into public.bnf_products (kind, slug, title, note, views, tiktok_url, ask, sort_order) values
('winter', 'winter-new-stock', 'Winter new stock', 'New arrivals winter stock — pinned on TikTok', '17K views', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7698724372516769045', 'Salam BNF, I want the new winter stock. What is the price?', 1),
('winter', 'winter-china-shipment', 'Winter stock — China shipment', 'Winter new stock, China shipment arrived — pinned on TikTok', '29.2K views', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7696185891395620148', 'Salam BNF, I want the winter stock from the China shipment. What is the price?', 2)
on conflict (slug) do nothing;

-- Latest drops (TikTok videos)
insert into public.bnf_products (kind, slug, title, note, tiktok_url, ask, sort_order) values
('drop', 'camofly-sweat-shirts', 'Camofly sweat shirts', 'Sweat shirts, just in', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714943888196226324', 'Salam BNF, I want the Camofly sweat shirts. What is the price?', 1),
('drop', 'safari-suit-elite', 'Safari suit — elite class', 'Safari suits', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714642702993722644', 'Salam BNF, I want the safari suit. What is the price?', 2),
('drop', 'baba-baggy-jeans', 'Baba baggy jeans', 'Children''s baggy jeans', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714582597535386901', 'Salam BNF, I want the Baba baggy jeans. What is the price?', 3),
('drop', 'baba-tracksuit', 'Baba tracksuit', 'Children''s tracksuit — 11.9K views on TikTok', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7714372115851414804', 'Salam BNF, I want the Baba tracksuit. What is the price?', 4),
('drop', 'baggy-denim-balloon-fit', 'Baggy denim balloon-fit', 'Baggy denim jeans, balloon fit', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713998424533650708', 'Salam BNF, I want the baggy denim balloon-fit jeans. What is the price?', 5),
('drop', 'baggy-denim', 'Baggy denim', 'Baggy denim jeans', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713590294180236565', 'Salam BNF, I want the baggy denim jeans. What is the price?', 6),
('drop', 'waistcoat-12-colours', 'Waistcoat — 12 colours', 'Waistcoats, new arrivals in 12 colours', 'https://www.tiktok.com/@bnfshoppingcentre209/video/7713476227503279380', 'Salam BNF, I want the waistcoat. What is the price and which colours are available?', 7)
on conflict (slug) do nothing;

-- Categories
insert into public.bnf_products (kind, slug, title, note, tile, ask, sort_order) values
('category', 'cat-winter-stock', 'Winter Stock', 'New winter arrivals in store now.', 'WN', 'Salam BNF, I want to see the Winter Stock. What is the price?', 1),
('category', 'cat-sweat-shirts', 'Sweat Shirts', 'Including Camofly sweat shirts.', 'SS', 'Salam BNF, I want to see the Sweat Shirts. What is the price?', 2),
('category', 'cat-tracksuits', 'Tracksuits', 'Tracksuits, including Baba tracksuits for kids.', 'TR', 'Salam BNF, I want to see the Tracksuits. What is the price?', 3),
('category', 'cat-safari-suits', 'Safari Suits', 'Elite class safari suits.', 'SF', 'Salam BNF, I want to see the Safari Suits. What is the price?', 4),
('category', 'cat-baggy-denim', 'Baggy Denim', 'Baggy denim and balloon-fit jeans.', 'DN', 'Salam BNF, I want to see the Baggy Denim. What is the price?', 5),
('category', 'cat-waistcoats', 'Waistcoats', 'New arrivals in 12 colours.', 'WC', 'Salam BNF, I want to see the Waistcoats. What is the price?', 6),
('category', 'cat-jackets', 'Jackets', 'Jackets and winter wear.', 'JK', 'Salam BNF, I want to see the Jackets. What is the price?', 7),
('category', 'cat-suits', 'Suits', 'Suits and formal wear.', 'ST', 'Salam BNF, I want to see the Suits. What is the price?', 8),
('category', 'cat-casual-shirts', 'Casual Shirts', 'Casual shirts for everyday wear.', 'SH', 'Salam BNF, I want to see the Casual Shirts. What is the price?', 9),
('category', 'cat-baba-kids', 'Baba — Kids', 'Baba baggy jeans and tracksuits for children.', 'BB', 'Salam BNF, I want to see the Baba kids range. What is the price?', 10)
on conflict (slug) do nothing;
