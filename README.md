# Merson Gel store

Responsive bilingual (English/Arabic) React + Vite storefront, with configurable bundle pricing and a Supabase database for orders.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`; preview it with `npm run preview`.

## Before launch

This workspace currently contains preview-only information. The unit price and discounts are examples, the product image and manufacturer details are placeholders, and Supabase is not configured. Do not accept live orders until you have:

1. Replaced the supplied product image at `public/merson-gel-hero.jpg` with the final approved product photo if needed.
2. Confirmed the product description, benefits, ingredients, and directions from the manufacturer. Update the copy in `src/App.jsx`; do not add unverified health claims.
3. Confirmed the retail unit price and offer percentages in both `src/config/productConfig.js` and `supabase/schema.sql`.
4. Added the WhatsApp contact number in `src/config/productConfig.js` using digits only, including the country code (for example `201001234567`).
5. Set up Supabase as described below.

The order form deliberately reports a configuration error rather than showing a success message when Supabase has not been set up.

## Supabase setup

1. Create a Supabase project, open **SQL Editor**, and run `supabase/schema.sql`.
2. Copy `.env.example` to `.env.local` and fill in the project URL and publishable (or legacy anon) key. Never use the secret / service_role key here.
3. Add the same two variables to your hosting provider, then rebuild.
4. Place a test order and check the `orders` table in **Table Editor**.

## Configuration locations

- Product name, demo unit price, offer discounts, popular bundle, image path, and WhatsApp number: `src/config/productConfig.js`
- English and Arabic page copy: `src/i18n/translations.js` (language choice is saved in browser local storage)
- Authoritative price validation and orders table: `supabase/schema.sql`
- Product information, FAQ, and manufacturer-direction placeholder: `src/App.jsx`
- Price totals and formatting: `src/utils/pricing.js`

`src/config/productConfig.js` and `supabase/schema.sql` intentionally contain matching example prices/discounts; update both together. The server rejects totals that do not match its own configuration.
