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
- `lib/config/shipping.ts` — Bahadurgarh origin, zone rates, PIN prefixes, PIN overrides
- `lib/config/payments.ts` — payment provider flag

Prices are stored in **paise** (₹149 = `14900`).

Pack photographs live in `public/products/study-survivor/` (`front.jpg`, `front-angle.jpg`, `back.jpg`, `back-angle.jpg`, `nutrition.jpg`).

Brand wordmark PNGs live in `public/brand/` (`moodlys-wordmark-brown.png`, `moodlys-wordmark-cream.png`). To regenerate from a new arch source PNG, run `node scripts/process-logo.mjs path/to/source.png`.

To set a PIN-specific courier charge, add it to `pinOverrides` in `lib/config/shipping.ts`. Zone prefixes cover local / Delhi NCR / rest of India. Set `ratesVerified: true` only after those rupee amounts match your courier.

Free delivery applies only to 4-bar (and 8, 12, …) orders while `freeDeliveryOnFourBarOffer` is true.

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
- Sign-in with Google, Apple, or Facebook (Supabase Auth); `/account` order history when logged in

## What needs an external service

- **WhatsApp**: business number
- **Forms**: `FORM_WEBHOOK_URL` (Formspree, Make, Zapier, or your API)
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
5. Create a [Resend](https://resend.com) API key. Set `RESEND_API_KEY` and `ORDER_ALERT_EMAIL`. Until you verify moodlys.com, Resend only sends from `beth.t@example.com`.
6. In Supabase Table Editor, open `orders` → Export CSV for Excel. Or connect Zapier/Make to `ORDER_SHEET_WEBHOOK_URL` so each enquiry appends a Google Sheet row (then File → Download Excel).
7. WhatsApp owner alerts: Meta Developer App → WhatsApp → copy **Phone number ID** and a permanent **access token** into `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN`. Add your number as a test recipient. Optional: approve a template named in `WHATSAPP_TEMPLATE_NAME` with four body variables (name, items, payable, PIN). `wa.me` on checkout is still the customer draft, not this owner ping.

Without those env vars, checkout stays honest: the form validates, but nothing is stored or emailed.

8. Run `supabase/migrations/002_auth_orders.sql` in the SQL Editor if you use sign-in (adds `user_id` and order read policy for logged-in customers).

## Sign-in (Google, Apple, Facebook)

Optional account area at `/account`. Guest checkout still works. Orders placed while signed in are linked to your Supabase user and listed on `/account`.

1. Supabase → Settings → API: copy **Project URL** into `NEXT_PUBLIC_SUPABASE_URL` (same value as `SUPABASE_URL`) and the **anon public** key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Authentication → URL configuration:
   - Site URL: your live site (e.g. `https://www.moodlys.com`)
   - Redirect URLs: `http://localhost:3000/auth/callback`, `https://www.moodlys.com/auth/callback`, `https://moodlys.com/auth/callback`
3. Authentication → Providers: enable **Google**, **Apple**, and **Facebook**. Each provider’s OAuth app must allow Supabase’s callback URL: `https://<project-ref>.supabase.co/auth/v1/callback`.
4. **Google:** Cloud Console → OAuth client → authorized redirect URI = Supabase callback above.
5. **Apple:** Developer → Services ID + key; paste Team ID, Key ID, and `.p8` into Supabase Apple provider.
6. **Facebook:** Meta app → Facebook Login → Valid OAuth Redirect URIs = same Supabase callback.
7. Add the public Supabase env vars on Vercel and redeploy.

**Production checklist (Vercel + Supabase):**

- Vercel Production: `NEXT_PUBLIC_SITE_URL=https://www.moodlys.com`
- Supabase Site URL: `https://www.moodlys.com`
- Supabase Redirect URLs: `https://www.moodlys.com/auth/callback`, `http://localhost:3000/auth/callback` (avoid relying on `*.vercel.app` for live sign-in)
- Razorpay live checkout: register `https://www.moodlys.com` in the Razorpay dashboard
- After a favicon deploy, browsers may cache the old tab icon — hard refresh or clear site data once

Phone OTP sign-in is not enabled yet (requires an SMS provider in Supabase, e.g. Twilio).

## Razorpay

Checkout creates a MOODLYS row, then a Razorpay order. The row is **`pending_payment`** until `/api/payments/razorpay/verify` checks the signature. Only then is it **`paid`**.

1. Create a [Razorpay](https://razorpay.com) account → Test mode → API Keys.
2. Set `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_ID` to the same Key Id (`rzp_test_...`).
3. Set `RAZORPAY_KEY_SECRET` (server only). Restart `npm run dev`.
4. Pay with a [Razorpay test card](https://razorpay.com/docs/payments/payments/test-card-details/). Example: `4111 1111 1111 1111`, any future expiry, any CVV.
5. Confirm the `orders` row status becomes `paid`.

Without those keys, checkout stays enquiry-only and will not mark anything paid. Switch to live keys (`rzp_live_`) only after test payments work.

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
