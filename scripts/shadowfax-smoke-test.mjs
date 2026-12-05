/**
 * One-shot Shadowfax staging checks. Usage:
 *   node scripts/shadowfax-smoke-test.mjs
 * Env: SHADOWFAX_API_TOKEN (required), optional SHADOWFAX_BASE_URL, SHADOWFAX_PICKUP_PIN, SHADOWFAX_PICKUP_* 
 */

const token = process.env.SHADOWFAX_API_TOKEN?.trim();
const base = (process.env.SHADOWFAX_BASE_URL || "https://dale.staging.shadowfax.in/api").replace(/\/$/, "");
const isProduction = base.includes("dale.shadowfax.in/api") && !base.includes("staging");

if (!token) {
  console.error("Set SHADOWFAX_API_TOKEN");
  process.exit(1);
}

const pickupPin = process.env.SHADOWFAX_PICKUP_PIN?.replace(/\D/g, "").slice(0, 6) || "110001";
const customerPin = process.env.SHADOWFAX_TEST_CUSTOMER_PIN?.replace(/\D/g, "").slice(0, 6) || "400001";
const pickupContact = (process.env.SHADOWFAX_PICKUP_CONTACT || "8168339815").replace(/\D/g, "").slice(-10);
const pickupName = process.env.SHADOWFAX_PICKUP_NAME || "MOODLYS";
const pickupAddress = process.env.SHADOWFAX_PICKUP_ADDRESS || "Test dispatch address";
const pickupCity = process.env.SHADOWFAX_PICKUP_CITY || "DELHI";

async function sfx(path, init = {}) {
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Token ${token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await fetch(url, { ...init, headers });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, json };
}

const checks = [];

async function run() {
  // 1. Reverse serviceability (known working shape)
  const rev = await sfx(`/v1/clients/serviceability/?service=customer_pickup&pincodes=${pickupPin}`);
  checks.push({
    name: "Reverse serviceability (customer_pickup)",
    ok: rev.status === 200,
    status: rev.status,
    body: rev.json,
  });

  // 2. Forward marketplace serviceability
  const fwdSvc = await sfx(`/v1/clients/serviceability/?service=marketplace&pincodes=${customerPin}`);
  const fwdSvcInvalid = fwdSvc.json?.message === "Invalid Request";
  checks.push({
    name: "Forward serviceability (marketplace)",
    ok: fwdSvc.status === 200 && !fwdSvcInvalid,
    warn: fwdSvcInvalid,
    status: fwdSvc.status,
    body: fwdSvcInvalid
      ? "Shadowfax returned Invalid Request for marketplace — skipped in app; place-order still used below."
      : fwdSvc.json,
  });

  if (isProduction && process.env.SHADOWFAX_SMOKE_ALLOW_PRODUCTION !== "true") {
    checks.push({
      name: "Place forward order",
      ok: true,
      skipped: true,
      body: "Skipped on production API. Set SHADOWFAX_SMOKE_ALLOW_PRODUCTION=true to create a live shipment.",
    });
    checks.push({
      name: "Place reverse pickup order",
      ok: true,
      skipped: true,
      body: "Skipped on production API.",
    });
    console.log(JSON.stringify({ baseUrl: base, isProduction, pickupPin, customerPin, checks }, null, 2));
    const failed = checks.filter((c) => !c.ok && !c.warn && !c.skipped);
    process.exit(failed.length ? 1 : 0);
    return;
  }

  // 3. Place forward order (staging or explicit production allow)
  const clientOrderId = `MOODLYS-SMOKE-${Date.now()}`;
  const forwardBody = {
    customer_details: {
      name: "MOODLYS Test Customer",
      contact: "9876543210",
      address_line_1: "123 Test Street",
      city: "MUMBAI",
      pincode: Number(customerPin),
    },
    order_details: {
      client_order_id: clientOrderId,
      product_value: 716,
      payment_mode: "prepaid",
      cod_amount: 0,
      order_service: "Regular",
    },
    pickup_details: {
      pickup_type: "seller",
      name: pickupName,
      contact: pickupContact,
      address_line_1: pickupAddress,
      city: pickupCity.toUpperCase(),
      pincode: Number(pickupPin),
    },
    return_details: {
      return_type: "seller",
      name: pickupName,
      contact: pickupContact,
      address_line_1: pickupAddress,
      city: pickupCity.toUpperCase(),
      pincode: Number(pickupPin),
    },
    product_details: [
      {
        sku_name: "Study Survivor",
        sku_id: "MDLY-SS-50",
        price: 179,
        category: "Confectionery",
      },
    ],
  };

  const place = await sfx("/v3/clients/orders/", {
    method: "POST",
    body: JSON.stringify(forwardBody),
  });
  const awb = place.json?.data?.awb_number;
  const placeOk = place.json?.message === "Success" && Boolean(awb);
  checks.push({
    name: "Place forward order",
    ok: placeOk,
    status: place.status,
    body: place.json,
    awb: awb || null,
  });

  // 4. Track forward (if AWB)
  if (awb) {
    const track = await sfx(`/v4/clients/orders/${encodeURIComponent(awb)}/track/`);
    checks.push({
      name: "Track forward order",
      ok: track.status === 200,
      status: track.status,
      body: track.json,
    });
  }

  // 5. Reverse pickup order
  const revId = `MOODLYS-REV-${Date.now()}`;
  const reverseBody = {
    customer_details: {
      name: "MOODLYS Test Customer",
      contact: "9876543210",
      address: "123 Test Street",
      city: pickupCity,
      pincode: Number(pickupPin),
    },
    return_details: {
      return_type: "origin",
      name: pickupName,
      address: pickupAddress,
      pincode: Number(pickupPin),
      contact: pickupContact,
    },
    order_details: { client_order_id: revId },
    sku_details: [{ sku_name: "Study Survivor", price: 179, return_reason: "Smoke test" }],
  };
  const revPlace = await sfx("/v1/clients/pickup/orders/", {
    method: "POST",
    body: JSON.stringify(reverseBody),
  });
  const revAwb = revPlace.json?.awb_number || revPlace.json?.data?.awb_number;
  checks.push({
    name: "Place reverse pickup order",
    ok: Boolean(revAwb) || revPlace.json?.message === "Success",
    status: revPlace.status,
    body: revPlace.json,
    awb: revAwb || null,
  });

  // 6. Local env readiness (same rules as lib/config/shadowfax.ts)
  const envReady =
    process.env.SHADOWFAX_ENABLED === "true" &&
    Boolean(process.env.SHADOWFAX_PICKUP_NAME?.trim()) &&
    (process.env.SHADOWFAX_PICKUP_CONTACT?.replace(/\D/g, "").slice(-10) || "").length === 10 &&
    Boolean(process.env.SHADOWFAX_PICKUP_ADDRESS?.trim()) &&
    Boolean(process.env.SHADOWFAX_PICKUP_CITY?.trim()) &&
    (process.env.SHADOWFAX_PICKUP_PIN?.replace(/\D/g, "") || "").length === 6;
  checks.push({
    name: "MOODLYS .env Shadowfax ready (SHADOWFAX_ENABLED + PICKUP_*)",
    ok: envReady,
    body: envReady ? "configured" : "missing SHADOWFAX_ENABLED=true or complete SHADOWFAX_PICKUP_* in .env.local",
  });

  console.log(JSON.stringify({ baseUrl: base, pickupPin, customerPin, checks }, null, 2));
  const failed = checks.filter((c) => !c.ok && !c.warn);
  process.exit(failed.length ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});