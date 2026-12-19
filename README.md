# Merson Gel store

Responsive bilingual (English/Arabic) React + Vite storefront, with configurable bundle pricing and a Google Apps Script endpoint for Google Sheets orders.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`; preview it with `npm run preview`.

## Before launch

This workspace currently contains preview-only information. The unit price and discounts are examples, the product image and manufacturer details are placeholders, and the order endpoint is empty. Do not accept live orders until you have:

1. Replaced the supplied product image at `public/merson-gel-hero.jpg` with the final approved product photo if needed.
2. Confirmed the product description, benefits, ingredients, and directions from the manufacturer. Update the copy in `src/App.jsx`; do not add unverified health claims.
3. Confirmed the retail unit price and offer percentages in both `src/config/productConfig.js` and `backend/Code.gs`.
4. Added the WhatsApp contact number in `src/config/productConfig.js` using digits only, including the country code (for example `201001234567`).
5. Created and deployed the Google Sheet / Apps Script endpoint below, then added its Web App URL to `googleSheetsEndpoint` in `src/config/productConfig.js`.

The order form deliberately reports a configuration error rather than showing a success message when the endpoint has not been set up.

## Google Sheets setup

1. Create a Google Sheet for store orders. Open **Extensions → Apps Script** from that spreadsheet so the script is bound to it.
2. Replace the editor contents with `backend/Code.gs` and save. `SHEET_NAME` is `Orders`; the script creates that tab and its required header row automatically on the first order. If you create the tab manually, keep the 16 column headers in the order defined in `HEADERS`.
3. In `backend/Code.gs`, set `BASE_UNIT_PRICE_EGP` and `DISCOUNTS_BY_QUANTITY` to the same confirmed values used by `src/config/productConfig.js`. The backend independently calculates and validates all submitted totals.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to your account, and access to **Anyone**. Review your organization's data-sharing policy before making the endpoint public.
5. Deploy, authorize the requested Google permissions, and copy the Web App URL ending in `/exec`.
6. Paste that URL into `googleSheetsEndpoint` in `src/config/productConfig.js`, save, and rebuild/redeploy the frontend.
7. Test a clearly identified test order and confirm it appears in the `Orders` tab with status `Pending`. Remove test records before launch.

The Web App URL is public by design and is not a credential. Do not put spreadsheet credentials, API keys, or other secrets in frontend code. The backend validates required fields, Egyptian mobile numbers, supported quantities and server-side pricing, ignores client-supplied payment/status values, rejects a honeypot field, uses a lock, and treats repeated order IDs idempotently. Keep Apps Script access limited to the spreadsheet owners who need it.

## Configuration locations

- Product name, demo unit price, offer discounts, popular bundle, image path, API URL, and WhatsApp number: `src/config/productConfig.js`
- English and Arabic page copy: `src/i18n/translations.js` (language choice is saved in browser local storage)
- Authoritative backend price/discount validation and sheet headers: `backend/Code.gs`
- Product information, FAQ, and manufacturer-direction placeholder: `src/App.jsx`
- Price totals and formatting: `src/utils/pricing.js`

`src/config/productConfig.js` and `backend/Code.gs` intentionally contain matching example prices/discounts; update both together. The server rejects totals that do not match its own configuration.
