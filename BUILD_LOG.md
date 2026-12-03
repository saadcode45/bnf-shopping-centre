# BNF Shopping Centre — new site build log

## Status (2026-12-03)
- ✅ Built locally: Next.js 14.2.18, production build clean, no errors.
- ✅ Pushed to GitHub: https://github.com/saadcode45/bnf-shopping-centre
  - Branch `main`, commit `a2e9d09` — "BNF Shopping Centre — premium glass
    store-app site, Supabase catalogue with bundled fallback".
- ⏳ Vercel deploy: BLOCKED — see "Vercel deploy (manual step needed)".
- ⏳ Supabase table: NOT yet created — see "Supabase (one-time setup)".
  The site works fully without it (bundled verified catalogue).

## What was built (~/workspace/bnf-website/)
Premium store-app look, black & white minimal only:
- Frosted-glass sticky header, glass cards, floating glass bottom tab bar
  on mobile — Home / Shop / TikTok / WhatsApp / Visit, minimal stroke
  icons, no emoji. Tab bar fits 360px (5 tabs, 10px labels).
- Black buttons, white background, black text. No bright colours.
- Fade/slide-in on scroll, hover lift on cards, smooth tab transitions.
  `prefers-reduced-motion` respected (animations off).
- Mobile-first: primary layout 360–390px, no sideways scroll
  (`overflow-x: hidden`, 2-column grids on mobile, 5 on desktop).
- Sections: hero (BNF Shopping Centre, "For all those customers who
  like to wear brands", TikTok stats 1,868 followers / 41.9K likes /
  33 videos), Winter New Arrivals (2 pinned TikTok videos), Shop by
  Category (10 categories), Latest Drops on TikTok (7 videos with
  "Watch on TikTok" links), How Ordering Works, Visit the Shop, footer.
- Showcase only: every product says "Price on WhatsApp" and links to
  wa.me/923116471209. NO prices anywhere on the site. No invented
  products, sizes, colours (except waistcoat 12 colours, verified) or
  testimonials. No stock photos used as product photos.

## Supabase (one-time setup)
- Project: `dzqmpwjarunwjskmjzcm` (shared Memora / Dawai project, Mumbai),
  https://dzqmpwjarunwjskmjzcm.supabase.co
- Table: `public.bnf_products` — SQL is ready in
  `supabase/bnf_products.sql` (CREATE TABLE + RLS public-read-only +
  INSERTs of the verified rows).
- To finish: open the Supabase dashboard for that project → SQL Editor →
  paste and run `supabase/bnf_products.sql`. The site re-reads the table
  every 60s, so new/edited products appear without a rebuild.
- Env vars the Vercel project needs (Production):
  - `NEXT_PUBLIC_SUPABASE_URL=https://dzqmpwjarunwjskmjzcm.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key — same one as the
    Dawai project uses; already in this project's local .env.local>`
  (Local `.env.local` is gitignored and is NOT in the repo.)

## Vercel deploy (manual step needed)
- The Vercel connector is blocked for team `saad-c6c5` (403: "Not
  authorized: Trying to access resource under scope saad-c6c5. You must
  re-authenticate to this scope"). Per the deploy-verification rules the
  connector was NOT retried. No `authorize_team_access` tool exists in
  the connector, and no Vercel CLI login exists on this machine.
- Manual route (same as Memora before): in the user's signed-in browser,
  open https://vercel.com/new → Import Git Repository →
  `saadcode45/bnf-shopping-centre` → team `saad-c6c5` → Deploy.
  Then add the two env vars above (Production) and redeploy.
- Expected live URL: https://bnf-shopping-centre.vercel.app
  (confirm the exact URL from the deployment; do not claim it live
  until the deployment tied to commit a2e9d09 is Ready and the page
  has been opened with a cache-busting query).

## Phone check
- Local production build served and fetched: all key content present
  (BNF, address, 03116471209, wa.me link, TikTok handle, Winter New
  Arrivals, Waistcoat, Price on WhatsApp). No 8500/3500 price on page.
- True 360px visual check: pending Playwright install / live URL check
  (see report). Do not call the layout phone-verified until a 360px
  screenshot or live-browser check confirms the tab bar fits.
