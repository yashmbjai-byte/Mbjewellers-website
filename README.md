# M.B.Jewellers — Production Website

Real customer catalogue + private admin for **mbjewellersmysore.com**, built from the
approved design (lotus MB logo, "A Golden Promise for Lifetime", menu drawer, category /
product pages, admin mirroring customer browsing).

**Stack:** Next.js (App Router, TypeScript) + Supabase (Postgres + Auth + Storage),
deploy-ready for Vercel (or Cloudflare). Chosen for free tiers while the owner tests:
no monthly platform fee, real database/RLS security, per-product pages with Open Graph
images so WhatsApp enquiries show the piece photo preview.

## Run locally (demo mode — no accounts needed)

```bash
npm install
npm run dev        # http://localhost:3000
```

With no Supabase env vars the app runs on seed data (9 photographed pieces + sample
tag piece I26619) and the admin at `/admin` is a clearly-labelled demo. Admin changes
work in memory for the session. **Do not enter real party names, stone charges or
customer details in demo mode.**

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Connect Supabase (free tier, owner's account)

1. Create a free project at supabase.com **in the owner's name/email**, enable
   2-step verification on the account.
2. SQL editor: run `supabase/migrations/001_init.sql`, then `supabase/seed.sql`.
   This creates tables, RLS policies, the `public_pieces` view (customer-safe columns
   only — party name / stone charges are never exposed), and the `product-media`
   storage bucket.
3. Auth → Users: create owner + staff users (strong unique passwords, 2-step
   verification). For each, insert a row in `profiles` (`role` = `owner`/`staff`,
   `active` = true). Set `active=false` to disable a staff login instantly.
4. Copy `.env.example` to `.env.local` and fill `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only secret).
5. Upload product photos via Admin (stored in Supabase Storage) — including the
   9 seed photos in `public/products/` if wanted as hosted media.

## Deploy (when owner approves — not done yet)

1. Create a free Vercel account in the owner's name; import this repo/folder.
2. Add the same env vars in Vercel project settings.
3. Add domain `mbjewellersmysore.com` in Vercel, then set the DNS records Vercel
   shows in Hostinger hPanel. HTTPS is automatic. Optionally put Cloudflare in front.
4. Test: customer browse → WhatsApp enquiry (photo preview), admin login, add piece,
   mark sold by tag, sold similar-design / made-on-order, phone back button.

## How it works

- **Customer:** 3D-look hero, menu drawer with owner-named style groups + categories,
  separate category pages (search, available-only, weight sort, Load More pagination
  for 2,000+ designs), product pages (photo/video gallery, code, weight rule —
  Gross+Net only when gross added, else single Weight — wishlist, related; sold shows
  "Look for similar design" + "Can be made on order"), WhatsApp enquiry to 9448739514
  with name/code/weight + `https://mbjewellersmysore.com/piece/CODE` link.
- **Admin (staff login, role-gated):** dashboard mirroring customer browsing, search
  category/style/item/tag code, status filters, item details with edit/status/delete,
  Add Item + Bulk Upload inside a category, style-group/category CRUD, bulk
  sold/delete/hide/available by pasted tag numbers with match preview, Mark Sold by
  Tag, manual tag entry + tag-photo OCR auto-fill with staff confirmation (never
  auto-saves; never auto-fills party/stone), multi-photo/video upload with type/size
  checks, private party-name + stone-charge fields (server-side only), order flow
  Enquiry → Price Confirmed → Prepaid → Reserved/Paid → BVC booking/tracking
  (admin-only) → Delivered → Sold, trash/recovery, activity log.
- **Security:** RLS + public view excluding private columns, server-side role checks,
  input validation (zod), upload type/size limits, security headers, secrets only in
  env vars. Enable daily backups in Supabase before go-live and test a restore.

## Owner accounts needed next (all free to start)

1. Supabase (database/auth/storage) — owner's email.
2. Vercel (hosting) — owner's email.
3. Later, only if needed: WhatsApp Business Platform, POS sync, BVC API.

Domain `mbjewellersmysore.com` is already booked (Hostinger, expires 2027-12-21,
auto-renew off) — DNS is connected only at deploy time, with owner approval.
