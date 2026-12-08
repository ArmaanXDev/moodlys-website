# MOODLYS

Premium D2C website for Study Survivor — 58% dark chocolate with Vietnamese coffee flavour.

## Run locally

```bash
cd "C:\Users\armaa\OneDrive\Desktop\Moodlys Website"
copy .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Update product, prices, and brand details

Edit these files only:

- `lib/config/product.ts` — name, flavour, weight, MRP, images, stock, ingredients, allergens, nutrition, storage
- `lib/config/offers.ts` — Diwali bundles, campaign dates, free-delivery flag, festive effects toggle
- `lib/config/site.ts` — tagline, Instagram, contact, WhatsApp (via env)
- `lib/config/shipping.ts` — PIN-based delivery (₹40/₹60), free delivery at 4+ bars
- `lib/config/payments.ts` — payment provider flag

Prices are stored in **paise** (₹149 = `14900`).

Pack photographs live in `public/products/study-survivor/` (`front.jpg`, `front-angle.jpg`, `back.jpg`, `back-angle.jpg`, `nutrition.jpg`).

Brand wordmark PNGs live in `public/brand/` (`moodlys-wordmark-brown.png`, `moodlys-wordmark-cream.png`). To regenerate from a new arch source PNG, run `node scripts/process-logo.mjs path/to/source.png`.

Delivery is ₹60 for orders of 1–2 bars and ₹80 for 3 or more bars (all India), set in `lib/config/shipping.ts`. Free delivery applies only to 4-bar (and 8, 12, …) orders while `freeDeliveryOnFourBarOffer` is true.

## Environment variables

See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL (`https://www.moodlys.com`) for SEO, OAuth links, sitemap, and structured data |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | International digits only, e.g. `9198XXXXXXXX` |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Defaults to @hey.moodlys |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Footer and contact |
| `NEXT_PUBLIC_CONTACT_PHONE` | Optional |
| `NEXT_PUBLIC_SUPABASE_URL` | Same as `SUPABASE_URL`; required for sign-in |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key; safe in browser |
| `FORM_WEBHOOK_URL` | Wholesale and contact form delivery |
| `FORM_WEBHOOK_SECRET` | Optional bearer token for the webhook |

No payment keys are included. Do not invent them.

## What already works

- Homepage, shop, product page, Diwali offers, cart, checkout UI, wholesale, contact, policies
- Greedy 1/2/4-bar bundle pricing, PIN-quoted delivery, persisted cart
- WhatsApp message preview via `wa.me` when a number is set
- SEO titles, Open Graph, product JSON-LD, sitemap, robots.txt
- Sign-in with Google (Supabase Auth); `/account` order history when logged in

## What needs an external service

- **WhatsApp**: business number
- **Forms**: saved to Supabase `form_enquiries` when configured; optional `FORM_WEBHOOK_URL`; email via Resend (`RESEND_API_KEY`, `ORDER_ALERT_EMAIL`)
- **Orders database**: Supabase Postgres (`orders` table)
- **Order alerts**: Resend email + WhatsApp Cloud API (owner ping)
- **Excel / Google Sheet**: optional `ORDER_SHEET_WEBHOOK_URL` (Make/Zapier → Sheet)
- **Payments**: Razorpay — keys in env; verify route marks `paid`

## Orders database

Checkout POSTs to `/api/orders`. Totals are recalculated on the server. Rows are saved as **enquiry**, not paid.

1. Create a project at [supabase.com](https://supabase.com).
2. SQL Editor → run `supabase/migrations/001_orders.sql`.
3. Settings → API: copy Project URL into `SUPABASE_URL`.
4. Settings → API: copy the **service_role** key into `SUPABASE_SERVICE_ROLE_KEY` (server only).
5. Create a [Resend](https://resend.com) API key. Set `RESEND_API_KEY` and `ORDER_ALERT_EMAIL=hello@moodlys.com`. Verify **moodlys.com** in Resend and set `ORDER_ALERT_FROM=MOODLYS <hello@moodlys.com>`. Also set `NEXT_PUBLIC_CONTACT_EMAIL=hello@moodlys.com` on Vercel (not a personal Gmail).
6. Run `supabase/migrations/003_form_enquiries.sql` so wholesale and contact forms are stored in `form_enquiries`.
7. In Supabase Table Editor, open `orders` → Export CSV for Excel. Or connect Zapier/Make to `ORDER_SHEET_WEBHOOK_URL` so each enquiry appends a Google Sheet row (then File → Download Excel).
8. WhatsApp: Meta Developer App → **Phone number ID** + **access token** → env vars. Owner alerts: `WHATSAPP_TEMPLATE_NAME`. Customer confirmations: copy the full template **body from `.env.example` into Meta Business Manager** (static text + `{{1}}`–`{{4}}`). The website only supplies the four variables; it does not change Hello, Items:, or the footer unless you update the template in Meta and redeploy is not required for that—only re-approval in Meta. **Webhooks:** Step 2 → Callback URL `https://www.moodlys.com/api/whatsapp/webhook`, Verify token = `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, subscribe to **messages**. Set `META_APP_SECRET` from the app’s Basic settings so POST signatures verify.

Without those env vars, checkout stays honest: the form validates, but nothing is stored or emailed.

8. Run `supabase/migrations/002_auth_orders.sql` in the SQL Editor if you use sign-in (adds `user_id` and order read policy for logged-in customers).
9. Run `supabase/migrations/004_order_fulfillment.sql` for shipped status, tracking ref, and WhatsApp delivery status on orders.

**Guest track:** `/track-order` — reference (e.g. `MD001`) + email or mobile. **Mark shipped:** `POST /api/orders/fulfill` with header `Authorization: Bearer $ORDER_FULFILLMENT_SECRET` and JSON `{ "orderId": "<uuid or MD ref>", "trackingRef": "optional" }` (sends customer email + WhatsApp). Run `supabase/migrations/005_order_ref.sql` in Supabase for `MD###` refs.

**Shadowfax (optional):** Set `SHADOWFAX_*` in `.env.example`. Run `supabase/migrations/007_shadowfax.sql`. With `SHADOWFAX_ENABLED=true`, `POST /api/orders/fulfill` without `trackingRef` creates a forward delivery (marketplace) and stores the AWB on the order. Manual AWB: `{ "shadowfax": false, "trackingRef": "..." }`. Reverse pickup (returns): `POST /api/orders/return-pickup` with `{ "orderId": "MD001", "returnReason": "Damaged in transit" }`. Webhook: `POST /api/shadowfax/webhook` (optional header `x-shadowfax-webhook-secret`). PIN check: `GET /api/shipping/courier-serviceability?pin=560034`. Docs: [Forward](https://developer.shadowfax.in/docs/forward-logistics/quickstart), [Reverse](https://developer.shadowfax.in/docs/reverse-logistics/quickstart).

## Sign-in (Google)

Optional account area at `/account`. Guest checkout still works. Orders placed while signed in are linked to your Supabase user and listed on `/account`.

1. Supabase → Settings → API: copy **Project URL** into `NEXT_PUBLIC_SUPABASE_URL` (same value as `SUPABASE_URL`) and the **anon public** key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Authentication → URL configuration:
   - Site URL: your live site (e.g. `https://www.moodlys.com`)
   - Redirect URLs: `http://localhost:3000/auth/callback`, `https://www.moodlys.com/auth/callback`, `https://moodlys.com/auth/callback`
3. Authentication → Providers: enable **Google** only. OAuth redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
4. **Google:** Cloud Console → OAuth client → authorized redirect URI = Supabase callback above.
5. Add the public Supabase env vars on Vercel and redeploy.

**Production checklist (Vercel + Supabase):**

- Vercel Production: `NEXT_PUBLIC_SITE_URL=https://www.moodlys.com`
- Branded email: `NEXT_PUBLIC_CONTACT_EMAIL=hello@moodlys.com`, `ORDER_ALERT_FROM=MOODLYS <hello@moodlys.com>`
- Analytics (optional): `NEXT_PUBLIC_GTM_ID` (defaults to `GTM-5FCVCVDL`), `NEXT_PUBLIC_GA4_MEASUREMENT_ID`. The Meta pixel and Conversions API were removed; re-add Meta tracking as a tag inside the GTM container rather than in app code.
- Supabase Site URL: `https://www.moodlys.com`
- Supabase Redirect URLs: `https://www.moodlys.com/auth/callback`, `http://localhost:3000/auth/callback` (avoid relying on `*.vercel.app` for live sign-in)
- Razorpay live checkout: register `https://www.moodlys.com` in the Razorpay dashboard
- After a favicon deploy, browsers may cache the old tab icon — hard refresh or clear site data once
- Optional product video: add `public/products/study-survivor/video.mp4` (gallery hides the player if the file is missing)

Phone OTP sign-in is not enabled yet (requires an SMS provider in Supabase, e.g. Twilio).

## Razorpay

[Standard Web Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) is integrated:

| Step | Route | Role |
|------|--------|------|
| Create Razorpay order | `POST /api/create-order` | `{ "amount": 71600 }` → `{ order_id, amount, currency, key_id }` (min 100 paise) |
| Verify signature only | `POST /api/verify-payment` | `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` |
| Store checkout (site) | `POST /api/orders` | Saves MOODLYS order + Razorpay order for the modal |
| Mark paid (site) | `POST /api/payments/razorpay/verify` | Signature check + updates Supabase `orders.status` |

The checkout page loads `checkout.razorpay.com/v1/checkout.js`, opens the modal, then calls verify.

1. Razorpay dashboard → **Test mode** → API keys.
2. `.env.local`: `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID` (same id), `RAZORPAY_KEY_SECRET`. `.env` is gitignored.
3. `npm run dev` → `/checkout` → pay with [test card](https://razorpay.com/docs/payments/payments/test-card-details/) `4111 1111 1111 1111`.
4. Order row should become **`paid`**.

Switch to `rzp_live_` keys only after test payments work.

## Deploy

[Vercel](https://vercel.com) is the most direct host for this Next.js app.

1. Push the repo to GitHub or GitLab.
2. Import the project in Vercel.
3. Set the environment variables from `.env.example`.
4. Set `NEXT_PUBLIC_SITE_URL=https://moodlys.com` (canonical domain for sitemap, Open Graph, and JSON-LD).

The live brand domain is [moodlys.com](https://moodlys.com). Local development still runs at [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
```

## Before accepting real orders

- [ ] Verified ingredients, allergens, nutrition, and storage
- [ ] Real product photography
- [ ] WhatsApp number
- [ ] Delivery charges and PIN coverage
- [ ] Legal review of shipping, returns, privacy, and terms
- [ ] Razorpay test payment verified, then live keys
- [ ] GST, FSSAI, and business identity details if required for sale
- [ ] Supabase `orders` table connected
- [ ] Resend alert email tested
- [ ] A way to receive and fulfil orders (database + WhatsApp)
- [ ] Replace example contact email
