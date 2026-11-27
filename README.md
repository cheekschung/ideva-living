# IDEVA Living — website

Next.js 16 (App Router, Cache Components) · React 19 · Tailwind CSS 4 · Motion · Supabase.

```bash
npm install
cp .env.example .env.local   # fill in Supabase etc.
npm run dev
```

## Structure
- `src/lib/site.ts` — company facts, contact, catalogues (verified sources only)
- `src/lib/catalog.ts` — collections + 97 products (codes from IDEVA's published posters)
- `src/lib/content.ts` — projects, applications, journal
- `src/components/tile-studio.tsx` — 3D pool / room visualiser
- `src/components/product-explorer.tsx` — faceted product filters + detail drawer + sample tray
- `src/app/api/inquiry/route.ts` — lead capture → Supabase `public.inquiries` and/or webhook

## Inquiry storage
Run `supabase/migrations/0001_inquiries.sql` in the Supabase SQL editor, then set
`NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. RLS allows insert only; read leads in the dashboard.

## Content still to supply (marked in the UI)
- Project photography, years, quantities and product codes (project pages show "To be confirmed")
- BLEZZ range and imagery
- Per-product finishes / technical data (shown as "On request")
- Journal articles are general editorial drafts — review before launch
