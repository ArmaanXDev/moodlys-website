#!/usr/bin/env node
/**
 * Integration doctor — tells you which integrations are actually wired.
 *
 *   node scripts/check-integrations.mjs
 *
 * Reads .env.local (via node --env-file) or the ambient environment. Prints
 * presence/absence and format sanity only — never the secret values themselves.
 */

const has = (k) => Boolean(process.env[k] && String(process.env[k]).trim());
const val = (k) => String(process.env[k] ?? "").trim();
const mask = (k) => {
  const v = val(k);
  if (!v) return "";
  if (v.length <= 8) return "•".repeat(v.length);
  return `${v.slice(0, 6)}${"•".repeat(Math.min(12, v.length - 6))}`;
};

const groups = [];

function group(name, checks) {
  groups.push({ name, checks });
}

group("Orders database (Supabase service role)", [
  ["SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL", has("SUPABASE_URL") || has("NEXT_PUBLIC_SUPABASE_URL"), () => val("SUPABASE_URL") || val("NEXT_PUBLIC_SUPABASE_URL")],
  ["SUPABASE_SERVICE_ROLE_KEY", has("SUPABASE_SERVICE_ROLE_KEY"), () => mask("SUPABASE_SERVICE_ROLE_KEY")],
  [
    "key looks like a service_role JWT",
    (() => {
      const k = val("SUPABASE_SERVICE_ROLE_KEY");
      if (!k) return false;
      try {
        const payload = JSON.parse(Buffer.from(k.split(".")[1] ?? "", "base64").toString());
        return payload.role === "service_role";
      } catch {
        return k.startsWith("sb_secret_");
      }
    })(),
    () => "role must be service_role",
  ],
]);

group("Auth (Supabase public pair — browser)", [
  ["NEXT_PUBLIC_SUPABASE_URL", has("NEXT_PUBLIC_SUPABASE_URL"), () => mask("NEXT_PUBLIC_SUPABASE_URL")],
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", has("NEXT_PUBLIC_SUPABASE_ANON_KEY"), () => mask("NEXT_PUBLIC_SUPABASE_ANON_KEY")],
  [
    "URL matches orders DB project",
    (() => {
      const a = val("SUPABASE_URL").replace(/\/$/, "");
      const b = val("NEXT_PUBLIC_SUPABASE_URL").replace(/\/$/, "");
      return !a || !b || a === b;
    })(),
    () => "auth URL and orders URL point at different projects",
  ],
]);

group("Payments (Razorpay)", [
  ["NEXT_PUBLIC_RAZORPAY_KEY_ID", has("NEXT_PUBLIC_RAZORPAY_KEY_ID"), () => mask("NEXT_PUBLIC_RAZORPAY_KEY_ID")],
  ["RAZORPAY_KEY_ID", has("RAZORPAY_KEY_ID"), () => mask("RAZORPAY_KEY_ID")],
  ["RAZORPAY_KEY_SECRET", has("RAZORPAY_KEY_SECRET"), () => mask("RAZORPAY_KEY_SECRET")],
  [
    "public and server key IDs match",
    (!has("NEXT_PUBLIC_RAZORPAY_KEY_ID") || !has("RAZORPAY_KEY_ID")) ||
      val("NEXT_PUBLIC_RAZORPAY_KEY_ID") === val("RAZORPAY_KEY_ID"),
    () => "they must be the same Key Id or checkout will fail",
  ],
  [
    "key mode is consistent (test vs live)",
    (() => {
      const ids = [val("NEXT_PUBLIC_RAZORPAY_KEY_ID"), val("RAZORPAY_KEY_ID")].filter(Boolean);
      if (!ids.length) return false;
      const modes = new Set(ids.map((id) => (id.startsWith("rzp_test_") ? "test" : id.startsWith("rzp_live_") ? "live" : "?")));
      return modes.size === 1 && !modes.has("?");
    })(),
    () => "use rzp_test_… locally, rzp_live_… in production",
  ],
  [
    "local env is NOT using live keys",
    !(process.env.NODE_ENV !== "production" && val("RAZORPAY_KEY_ID").startsWith("rzp_live_")),
    () => "DANGER: live keys in local env — a test click can charge a real card",
  ],
]);

group("Transactional email (Resend)", [
  ["RESEND_API_KEY", has("RESEND_API_KEY"), () => mask("RESEND_API_KEY")],
  ["ORDER_ALERT_EMAIL", has("ORDER_ALERT_EMAIL"), () => val("ORDER_ALERT_EMAIL")],
  [
    "ORDER_ALERT_FROM is not the Resend sandbox",
    Boolean(val("ORDER_ALERT_FROM")) && !val("ORDER_ALERT_FROM").includes("onboarding@resend.dev"),
    () => "onboarding@resend.dev cannot deliver to customers",
  ],
]);

group("WhatsApp alerts (Meta Cloud API)", [
  ["WHATSAPP_ACCESS_TOKEN", has("WHATSAPP_ACCESS_TOKEN"), () => mask("WHATSAPP_ACCESS_TOKEN")],
  ["WHATSAPP_PHONE_NUMBER_ID", has("WHATSAPP_PHONE_NUMBER_ID"), () => val("WHATSAPP_PHONE_NUMBER_ID")],
  ["WHATSAPP_ALERT_TO", has("WHATSAPP_ALERT_TO"), () => val("WHATSAPP_ALERT_TO")],
  ["WHATSAPP_TEMPLATE_NAME", has("WHATSAPP_TEMPLATE_NAME"), () => val("WHATSAPP_TEMPLATE_NAME")],
  ["META_APP_SECRET (webhook signatures)", has("META_APP_SECRET"), () => mask("META_APP_SECRET")],
  ["WHATSAPP_WEBHOOK_VERIFY_TOKEN", has("WHATSAPP_WEBHOOK_VERIFY_TOKEN"), () => mask("WHATSAPP_WEBHOOK_VERIFY_TOKEN")],
]);

group("Shipping (Shadowfax)", [
  ["SHADOWFAX_ENABLED=true", val("SHADOWFAX_ENABLED") === "true", () => val("SHADOWFAX_ENABLED") || "unset"],
  ["SHADOWFAX_API_TOKEN", has("SHADOWFAX_API_TOKEN"), () => mask("SHADOWFAX_API_TOKEN")],
  [
    "pickup warehouse complete",
    ["SHADOWFAX_PICKUP_NAME", "SHADOWFAX_PICKUP_CONTACT", "SHADOWFAX_PICKUP_ADDRESS", "SHADOWFAX_PICKUP_CITY", "SHADOWFAX_PICKUP_PIN"].every(has),
    () => "name, contact, address, city, PIN all required",
  ],
  ["SHADOWFAX_WEBHOOK_SECRET", has("SHADOWFAX_WEBHOOK_SECRET"), () => mask("SHADOWFAX_WEBHOOK_SECRET")],
]);

group("Analytics", [
  ["NEXT_PUBLIC_GTM_ID", has("NEXT_PUBLIC_GTM_ID"), () => val("NEXT_PUBLIC_GTM_ID")],
  ["NEXT_PUBLIC_META_PIXEL_ID", has("NEXT_PUBLIC_META_PIXEL_ID"), () => val("NEXT_PUBLIC_META_PIXEL_ID")],
  ["META_CAPI_ACCESS_TOKEN (server Purchase)", has("META_CAPI_ACCESS_TOKEN"), () => mask("META_CAPI_ACCESS_TOKEN")],
]);

group("Forms & ops", [
  ["FORM_WEBHOOK_URL or RESEND_API_KEY", has("FORM_WEBHOOK_URL") || has("RESEND_API_KEY"), () => has("FORM_WEBHOOK_URL") ? "webhook" : "email"],
  ["ORDER_FULFILLMENT_SECRET", has("ORDER_FULFILLMENT_SECRET"), () => mask("ORDER_FULFILLMENT_SECRET")],
  ["ORDER_SHEET_WEBHOOK_URL (optional)", has("ORDER_SHEET_WEBHOOK_URL"), () => mask("ORDER_SHEET_WEBHOOK_URL")],
]);

let failures = 0;
console.log("\nMOODLYS integration check\n");

for (const { name, checks } of groups) {
  console.log(`  ${name}`);
  for (const [label, ok, detail] of checks) {
    const mark = ok ? "  ok  " : "  --  ";
    const suffix = ok ? "" : `   <- ${detail()}`;
    console.log(`  ${mark}${label}${suffix}`);
    if (!ok) failures++;
  }
  console.log("");
}

if (failures === 0) {
  console.log("All checks passed.\n");
} else {
  console.log(`${failures} check(s) outstanding. Items marked "--" are not configured.\n`);
}

process.exit(0);
