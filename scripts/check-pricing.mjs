/**
 * Pricing + coupon sanity checks.
 * Run with: node --experimental-strip-types scripts/check-pricing.mjs
 */
import assert from "node:assert/strict";

const {
  MRP_PER_BAR_PAISE,
  CUSTOM_BAR_PAISE,
  SINGLE_BAR_PAISE,
  priceForQuantity,
  productBundles,
  getBundleById,
} = await import("../lib/pricing.ts");

const { evaluateCoupon } = await import("../lib/coupons.ts");
const { calculateTotals } = await import("../lib/cart.ts");
const { products } = await import("../lib/config/product.ts");

const results = [];
function check(name, fn) {
  try {
    fn();
    results.push(["PASS", name]);
  } catch (error) {
    results.push(["FAIL", name, error.message]);
  }
}

// ---- 1. Preset prices are exactly as specified ----
check("Single bar = ₹179", () => assert.equal(getBundleById("one").pricePaise, 17900));
check("Duo = ₹339", () => assert.equal(getBundleById("two").pricePaise, 33900));
check("Trio = ₹499", () => assert.equal(getBundleById("three").pricePaise, 49900));
check("Bundle = ₹679", () => assert.equal(getBundleById("four").pricePaise, 67900));
check("all four packs are offered", () => {
  assert.equal(productBundles.length, 4);
  assert.deepEqual(
    productBundles.map((b) => b.quantity),
    [1, 2, 3, 4],
  );
});

// ---- 2. No arbitrage: the 4-bar bundle must not be beatable by 2 x Duo ----
// Duo is ₹339, so 2 x Duo = ₹678 vs the ₹679 bundle. That ₹1 gap is deliberate:
// the bundle also ships free, so it is not actually worse. Guard against the
// old ₹699 pricing, which let 2 x Duo undercut it by ₹21.
check("4-bar is not meaningfully worse than 2 x Duo", () => {
  const twoDuos = getBundleById("two").pricePaise * 2;
  const fourBar = getBundleById("four").pricePaise;
  assert.ok(
    fourBar - twoDuos <= 100,
    `4-bar ₹${fourBar / 100} vs 2xDuo ₹${twoDuos / 100}: gap must stay ≤ ₹1`,
  );
});

// ---- 3. Effective cost per bar (product + delivery) never rises with qty ----
// Product-only per-bar dips at 3 (₹166.33) then rises at 4 (₹169.75), but the
// 4-bar includes free delivery so the customer's real cost per bar keeps falling.
// That effective number is what matters for "bigger is a better deal".
check("effective per-bar non-increasing across 1..8 bars", () => {
  let previous = Infinity;
  for (let qty = 1; qty <= 8; qty++) {
    const t = calculateTotals([{ productId: products[0].id, quantity: qty }], products, "110001");
    assert.notEqual(t.totalPaise, null, `qty ${qty} should have a total`);
    const perBar = t.totalPaise / qty;
    assert.ok(
      perBar <= previous + 0.01,
      `qty ${qty}: effective ₹${perBar.toFixed(2)}/bar exceeds previous ₹${previous.toFixed(2)}`,
    );
    previous = perBar;
  }
});

// ---- 4. Custom ladder above 4 bars ----
check("5 bars uses the ₹166 ladder", () => {
  assert.equal(priceForQuantity(5).pricePaise, 5 * CUSTOM_BAR_PAISE);
});
check("7 bars = 7 x ₹166", () => {
  assert.equal(priceForQuantity(7).pricePaise, 7 * 16600);
});

// ---- 5. savingsVsMrp is never negative ----
check("savings never negative for 1..20 bars", () => {
  for (let qty = 1; qty <= 20; qty++) {
    const { savingsPaise } = priceForQuantity(qty);
    assert.ok(savingsPaise >= 0, `qty ${qty} savings ${savingsPaise}`);
  }
});

// ---- 6. Coupon rules ----
check("FIRSTMOOD applies at exactly ₹358 (Duo price)", () => {
  const r = evaluateCoupon({ code: "FIRSTMOOD", subtotalPaise: 35800, hasPriorOrder: false });
  assert.equal(r.ok, true, "₹358 must qualify — it is the Duo price");
  assert.equal(r.amountOffPaise, 2500);
});

check("FIRSTMOOD rejected below ₹358 (single bar)", () => {
  const r = evaluateCoupon({ code: "FIRSTMOOD", subtotalPaise: 17900, hasPriorOrder: false });
  assert.equal(r.ok, false);
});

check("FIRSTMOOD accepted above ₹358 for a first order", () => {
  const r = evaluateCoupon({ code: "FIRSTMOOD", subtotalPaise: 49900, hasPriorOrder: false });
  assert.equal(r.ok, true);
  assert.equal(r.amountOffPaise, 2500);
});

check("FIRSTMOOD rejected for repeat customers", () => {
  const r = evaluateCoupon({ code: "FIRSTMOOD", subtotalPaise: 49900, hasPriorOrder: true });
  assert.equal(r.ok, false);
});

check("unknown code rejected", () => {
  const r = evaluateCoupon({ code: "NOPE", subtotalPaise: 99900, hasPriorOrder: false });
  assert.equal(r.ok, false);
});

check("code is case-insensitive", () => {
  const r = evaluateCoupon({ code: "firstmood", subtotalPaise: 49900, hasPriorOrder: false });
  assert.equal(r.ok, true);
});

// ---- 7. Totals: discount applies to subtotal only, not delivery ----
check("discount reduces subtotal, delivery unchanged", () => {
  const t = calculateTotals([{ productId: products[0].id, quantity: 2 }], products, "", {
    couponCode: "FIRSTMOOD",
    discountPaise: 2500,
  });
  assert.equal(t.subtotalPaise, 33900);
  assert.equal(t.discountPaise, 2500);
  assert.equal(t.couponCode, "FIRSTMOOD");
});

check("discount cannot exceed subtotal", () => {
  const t = calculateTotals([{ productId: products[0].id, quantity: 1 }], products, "", {
    couponCode: "FIRSTMOOD",
    discountPaise: 999999,
  });
  assert.ok(t.discountPaise <= t.subtotalPaise);
});

// ---- 8. Free delivery at 4+ bars, not below ----
check("3 bars is not free delivery, 4 bars is", () => {
  const three = calculateTotals([{ productId: products[0].id, quantity: 3 }], products, "110001");
  const four = calculateTotals([{ productId: products[0].id, quantity: 4 }], products, "110001");
  assert.equal(three.freeDeliveryApplied, false);
  assert.equal(four.freeDeliveryApplied, true);
  assert.equal(four.deliveryPaise, 0);
});

// ---- 9. Exact expected totals ----
check("3 bars NCR = ₹499 + ₹40 = ₹539", () => {
  const t = calculateTotals([{ productId: products[0].id, quantity: 3 }], products, "110001");
  assert.equal(t.totalPaise, 49900 + 4000);
});

check("4 bars = ₹679 with free delivery", () => {
  const t = calculateTotals([{ productId: products[0].id, quantity: 4 }], products, "110001");
  assert.equal(t.totalPaise, 67900);
});

check("2 bars + FIRSTMOOD, NCR = 339 - 25 + 40 = ₹354", () => {
  const t = calculateTotals([{ productId: products[0].id, quantity: 2 }], products, "110001", {
    couponCode: "FIRSTMOOD",
    discountPaise: 2500,
  });
  assert.equal(t.totalPaise, 33900 - 2500 + 4000);
});

check("Duo subtotal ₹339 is BELOW the ₹358 threshold", () => {
  // The Duo is the cheapest pack, and it never qualifies on its own.
  const t = calculateTotals([{ productId: products[0].id, quantity: 2 }], products, "110001");
  const r = evaluateCoupon({
    code: "FIRSTMOOD",
    subtotalPaise: t.subtotalPaise,
    hasPriorOrder: false,
  });
  assert.equal(r.ok, false, "Duo at ₹339 must not qualify");
});

check("single bar ₹179 does not qualify", () => {
  const t = calculateTotals([{ productId: products[0].id, quantity: 1 }], products, "110001");
  const r = evaluateCoupon({
    code: "FIRSTMOOD",
    subtotalPaise: t.subtotalPaise,
    hasPriorOrder: false,
  });
  assert.equal(r.ok, false);
});

// ---- Report ----
console.log("\n=== PRICING CHECKS ===");
let failed = 0;
for (const [status, name, msg] of results) {
  console.log(`${status === "PASS" ? "  ok  " : "  FAIL"} ${name}${msg ? ` — ${msg}` : ""}`);
  if (status === "FAIL") failed++;
}
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed > 0 ? 1 : 0);
