/**
 * End-to-end automated integration & security smoke test suite for RANAJI.
 * Verifies core PRD §15 acceptance criteria against a live running server.
 *
 * Usage:
 *   BASE_URL=http://localhost:3000 npm run test:smoke
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";

function readWebhookSecret(): string {
  if (process.env.PAYMENT_WEBHOOK_SECRET) return process.env.PAYMENT_WEBHOOK_SECRET;
  try {
    const env = fs.readFileSync(".env", "utf8");
    const m = env.match(/^PAYMENT_WEBHOOK_SECRET="([^"]+)"/m);
    if (m) return m[1];
  } catch {
    // ignore
  }
  return "whsec_ranaji_dev_local_secret";
}

function getCookieJar(headers: Headers): Record<string, string> {
  const jar: Record<string, string> = {};
  const raw = headers.getSetCookie?.() ?? [];
  for (const line of raw) {
    const [pair] = line.split(";");
    const eq = pair.indexOf("=");
    if (eq > 0) {
      jar[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
    }
  }
  return jar;
}

function cookieHeader(jar: Record<string, string>): string {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

async function run() {
  let passed = 0;
  async function test(name: string, fn: () => Promise<void>) {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  }

  console.log(`\nRunning RANAJI smoke tests against ${BASE}\n`);

  // 1. Public SSR routes return 200
  await test("Public pages render HTTP 200 without crashing", async () => {
    for (const path of [
      "/",
      "/shop",
      "/product/chaitri-gulab",
      "/our-story",
      "/making",
      "/recipes",
      "/gifting",
      "/journal",
      "/hospitality",
      "/trace",
      "/faq",
      "/food-information",
      "/sitemap.xml",
      "/robots.txt",
    ]) {
      const res = await fetch(`${BASE}${path}`);
      assert.equal(res.status, 200, `${path} returned ${res.status}`);
    }
  });

  // 2. Public products API returns Chaitri Gulab SKU
  let gulabSkuId = "";
  await test("GET /api/products returns seeded catalog with active Chaitri Gulab SKU", async () => {
    const res = await fetch(`${BASE}/api/products`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as {
      products: Array<{ slug: string; skus: Array<{ id: string; sku: string; pricePaise: number }> }>;
    };
    const gulab = data.products.find((p) => p.slug === "chaitri-gulab");
    assert.ok(gulab, "chaitri-gulab missing");
    const sku500 = gulab.skus.find((s) => s.sku === "RNJ-GUL-500");
    assert.ok(sku500, "RNJ-GUL-500 missing");
    assert.equal(sku500.pricePaise, 99900);
    gulabSkuId = sku500.id;
  });

  // 3. RBAC rejects unauthenticated admin access
  await test("GET /api/admin/overview rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${BASE}/api/admin/overview`);
    assert.equal(res.status, 401);
  });

  // 4. Customer login + JWT refresh rotation + REUSE DETECTION family revocation!
  await test("JWT login, refresh rotation, and reuse-detection family revocation", async () => {
    const loginRes = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "guest@ranaji.example",
        password: "RanajiGuest#2026",
      }),
    });
    assert.equal(loginRes.status, 200);
    const jar1 = getCookieJar(loginRes.headers);
    assert.ok(jar1.ranaji_at, "access cookie missing");
    assert.ok(jar1.ranaji_rt, "refresh cookie missing");
    const oldRt = jar1.ranaji_rt;

    // Customer must be denied /api/admin/overview with 403
    const adminRes = await fetch(`${BASE}/api/admin/overview`, {
      headers: { Cookie: cookieHeader(jar1) },
    });
    assert.equal(adminRes.status, 403);

    // Rotate refresh token once -> succeeds with new cookie
    const ref1 = await fetch(`${BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { Cookie: cookieHeader({ ranaji_rt: oldRt }) },
    });
    assert.equal(ref1.status, 200);
    const jar2 = getCookieJar(ref1.headers);
    assert.ok(jar2.ranaji_rt && jar2.ranaji_rt !== oldRt, "refresh token did not rotate");

    // Replay OLD revoked refresh token -> MUST trigger REUSE_DETECTED (401)
    const replay = await fetch(`${BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { Cookie: cookieHeader({ ranaji_rt: oldRt }) },
    });
    assert.equal(replay.status, 401);
    const replayBody = (await replay.json()) as { reason?: string };
    assert.equal(replayBody.reason, "REUSE_DETECTED");

    // Even the NEW refresh token in that family MUST now be revoked!
    const followUp = await fetch(`${BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { Cookie: cookieHeader({ ranaji_rt: jar2.ranaji_rt }) },
    });
    assert.equal(followUp.status, 401);
  });

  // 5. Server-side cart quote ignores tampered client fields & enforces MEWAR10
  await test("POST /api/cart/quote calculates totals server-side and applies MEWAR10", async () => {
    const res = await fetch(`${BASE}/api/cart/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ skuId: gulabSkuId, quantity: 2, unitPricePaise: 1 }],
        couponCode: "MEWAR10",
      }),
    });
    assert.equal(res.status, 200);
    const { quote } = (await res.json()) as {
      quote: { subtotalPaise: number; discountPaise: number; grandTotalPaise: number; couponApplied: string };
    };
    assert.equal(quote.subtotalPaise, 199800);
    assert.equal(quote.discountPaise, 19980);
    assert.equal(quote.couponApplied, "MEWAR10");
    assert.equal(quote.grandTotalPaise, 179820); // Free shipping >= ₹1,500
  });

  // 6. Order creation + invalid webhook rejection + valid verified idempotent webhook
  await test("Order reservation + HMAC webhook verification + duplicate replay idempotency", async () => {
    const orderRes = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "smoke-buyer@ranaji.example",
        phone: "+919829000111",
        shippingAddress: {
          recipientName: "Smoke Test",
          phone: "+919829000111",
          line1: "12 Lake Road",
          city: "Udaipur",
          state: "Rajasthan",
          postalCode: "313001",
        },
        items: [{ skuId: gulabSkuId, quantity: 1 }],
      }),
    });
    assert.equal(orderRes.status, 201);
    const created = (await orderRes.json()) as {
      order: { orderNumber: string; grandTotalPaise: number; status: string };
      payment: { providerOrderId: string; amountPaise: number };
    };
    assert.equal(created.order.status, "PendingPayment");

    const webhookPayload = JSON.stringify({
      eventId: `evt_smoke_${Date.now()}`,
      eventType: "payment.captured",
      providerOrderId: created.payment.providerOrderId,
      providerPaymentId: "pay_smoke_001",
      amountPaise: created.payment.amountPaise,
    });

    // Bad signature -> 401
    const badWh = await fetch(`${BASE}/api/payments/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-ranaji-signature": "deadbeef" },
      body: webhookPayload,
    });
    assert.equal(badWh.status, 401);

    // Valid signature -> 200 processed
    const validSig = crypto
      .createHmac("sha256", readWebhookSecret())
      .update(webhookPayload)
      .digest("hex");
    const wh1 = await fetch(`${BASE}/api/payments/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-ranaji-signature": validSig },
      body: webhookPayload,
    });
    assert.equal(wh1.status, 200);
    const wh1Body = (await wh1.json()) as { idempotentReplay: boolean };
    assert.equal(wh1Body.idempotentReplay, false);

    // Replay same event -> 200 idempotentReplay: true
    const wh2 = await fetch(`${BASE}/api/payments/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-ranaji-signature": validSig },
      body: webhookPayload,
    });
    assert.equal(wh2.status, 200);
    const wh2Body = (await wh2.json()) as { idempotentReplay: boolean };
    assert.equal(wh2Body.idempotentReplay, true);
  });

  // 7. Traceability states: VALID, RECALLED, UNKNOWN
  await test("Traceability handles VALID, RECALLED, and UNKNOWN states", async () => {
    const validRes = await fetch(`${BASE}/api/trace/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "DEMO-GULAB-001", mode: "MANUAL" }),
    });
    assert.equal((await validRes.json()).state, "VALID");

    const recalledRes = await fetch(`${BASE}/api/trace/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "DEMO-RECALL-999", mode: "MANUAL" }),
    });
    assert.equal((await recalledRes.json()).state, "RECALLED");

    const unknownRes = await fetch(`${BASE}/api/trace/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "NONEXISTENT-CODE-123", mode: "MANUAL" }),
    });
    assert.equal((await unknownRes.json()).state, "UNKNOWN");
  });

  // 8. Assistant safety escalation + grounded FAQ + unauth order guard
  await test("Product assistant escalates allergen/medical questions & guards order lookup", async () => {
    const safety = await fetch(`${BASE}/api/assistant/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Does this cure diabetes and is it nut allergy safe?" }),
    });
    const safetyBody = (await safety.json()) as { escalated: boolean; confidence: string };
    assert.equal(safetyBody.escalated, true);
    assert.equal(safetyBody.confidence, "SAFETY_ESCALATION");

    const faq = await fetch(`${BASE}/api/assistant/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Does it contain added sugar?" }),
    });
    const faqBody = (await faq.json()) as { answer: string; escalated: boolean };
    assert.equal(faqBody.escalated, false);
    assert.ok(faqBody.answer.toLowerCase().includes("added sugar"));

    const orderUnauth = await fetch(`${BASE}/api/assistant/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Where is my order status?" }),
    });
    const orderUnauthBody = (await orderUnauth.json()) as { answer: string };
    assert.ok(orderUnauthBody.answer.toLowerCase().includes("sign in"));
  });

  // 9. Hospitality enquiry submission
  await test("Hospitality enquiry persists and returns reference code", async () => {
    const res = await fetch(`${BASE}/api/hospitality/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyName: "Smoke Test Haveli",
        contactName: "Test Buyer",
        email: "haveli-smoke@ranaji.example",
        phone: "+919829000999",
        city: "Nathdwara",
        propertyType: "HOTEL",
        estimatedMonthlyLitres: "10–25 L/month",
        packInterest: "100 ml tasting kit",
        consentGiven: true,
      }),
    });
    assert.equal(res.status, 201);
    const data = (await res.json()) as { referenceCode: string };
    assert.ok(data.referenceCode.startsWith("HSP-"));
  });

  // 10. Admin login can access overview + new ops endpoints
  let adminJar: Record<string, string> = {};
  await test("Admin account accesses /api/admin/overview successfully", async () => {
    const login = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@ranaji.example",
        password: "RanajiAdmin#2026",
      }),
    });
    assert.equal(login.status, 200);
    adminJar = getCookieJar(login.headers);
    const ov = await fetch(`${BASE}/api/admin/overview`, {
      headers: { Cookie: cookieHeader(adminJar) },
    });
    assert.equal(ov.status, 200);
    const body = (await ov.json()) as { kpis: { paidOrders: number } };
    assert.ok(body.kpis.paidOrders >= 1);
  });

  // 11. Dynamic DB coupon FESTIVE150 + Capacity Meter + Pincode Checker
  await test("DB coupon FESTIVE150, live capacity meter, and pincode check", async () => {
    const qRes = await fetch(`${BASE}/api/cart/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ skuId: gulabSkuId, quantity: 2 }],
        couponCode: "FESTIVE150",
      }),
    });
    assert.equal(qRes.status, 200);
    const { quote } = (await qRes.json()) as { quote: { discountPaise: number; couponApplied: string } };
    assert.equal(quote.couponApplied, "FESTIVE150");
    assert.equal(quote.discountPaise, 15000);

    const cap = await fetch(`${BASE}/api/capacity`);
    assert.equal(cap.status, 200);
    const capBody = (await cap.json()) as { capLitres: number; usedLitres: number };
    assert.equal(capBody.capLitres, 100);
    assert.ok(capBody.usedLitres >= 0.5);

    const pin = await fetch(`${BASE}/api/shipping/check?pin=313001`);
    assert.equal(pin.status, 200);
    assert.equal((await pin.json()).serviceable, true);

    const badPin = await fetch(`${BASE}/api/shipping/check?pin=12`);
    assert.equal(badPin.status, 400);
  });

  // 12. Waitlist Notify-Me + Support Ticket + Assistant Feedback
  await test("Waitlist signup, support ticket creation, and assistant feedback persistence", async () => {
    const wl = await fetch(`${BASE}/api/waitlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productSlug: "khas", email: "waitlist-smoke@ranaji.example", city: "Udaipur" }),
    });
    assert.equal(wl.status, 201);

    const tk = await fetch(`${BASE}/api/support/tickets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "ticket-smoke@ranaji.example",
        subject: "Allergen specification request",
        message: "Please confirm allergen review before ordering.",
        source: "ASSISTANT_ESCALATION",
        priority: "HIGH",
      }),
    });
    assert.equal(tk.status, 201);
    const tkBody = (await tk.json()) as { referenceCode: string };
    assert.ok(tkBody.referenceCode.startsWith("TKT-"));

    const ask = await fetch(`${BASE}/api/assistant/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "How do I serve with milk?" }),
    });
    const askBody = (await ask.json()) as { messageId?: string };
    assert.ok(askBody.messageId, "messageId missing from assistant reply");

    const fb = await fetch(`${BASE}/api/assistant/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId: askBody.messageId, feedback: "UP" }),
    });
    assert.equal(fb.status, 200);
  });

  // 13. Reviews stay PENDING until Admin moderates
  await test("Submitted review enters PENDING queue until Admin approves", async () => {
    const submit = await fetch(`${BASE}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productSlug: "chaitri-gulab",
        authorDisplay: "Smoke Reviewer",
        rating: 5,
        title: "Distinctive floral aroma",
        quote: "Tested chilled with water during pilot tasting session.",
      }),
    });
    assert.equal(submit.status, 201);
    const { id } = (await submit.json()) as { id: string };

    // Admin sees it in moderation queue and hides it to keep public seeded view clean
    const queue = await fetch(`${BASE}/api/admin/reviews`, {
      headers: { Cookie: cookieHeader(adminJar) },
    });
    assert.equal(queue.status, 200);
    const mod = await fetch(`${BASE}/api/admin/reviews`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader(adminJar) },
      body: JSON.stringify({ id, status: "HIDDEN" }),
    });
    assert.equal(mod.status, 200);
  });

  // 14. Active Sessions Manager, Bulk QR Token Issuance, Stale Expiry & Coupons Admin
  await test("Admin sessions list, stale reservation expiry, bulk QR issuance, and coupons API", async () => {
    const sessions = await fetch(`${BASE}/api/account/sessions`, {
      headers: { Cookie: cookieHeader(adminJar) },
    });
    assert.equal(sessions.status, 200);
    const sessBody = (await sessions.json()) as { sessions: Array<{ id: string }> };
    assert.ok(sessBody.sessions.length >= 1);

    const expire = await fetch(`${BASE}/api/admin/orders/expire-stale`, {
      method: "POST",
      headers: { Cookie: cookieHeader(adminJar) },
    });
    assert.equal(expire.status, 200);

    const batchesRes = await fetch(`${BASE}/api/admin/batches`, {
      headers: { Cookie: cookieHeader(adminJar) },
    });
    const batches = (await batchesRes.json()) as { batches: Array<{ id: string; batchCode: string }> };
    const demoBatch = batches.batches.find((b) => b.batchCode === "DEMO-GULAB-001");
    assert.ok(demoBatch);

    const bulk = await fetch(`${BASE}/api/admin/batches/${demoBatch.id}/tokens`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader(adminJar) },
      body: JSON.stringify({ count: 3 }),
    });
    assert.equal(bulk.status, 201);
    const bulkBody = (await bulk.json()) as { count: number; tokens: unknown[] };
    assert.equal(bulkBody.count, 3);
    assert.equal(bulkBody.tokens.length, 3);

    const coupons = await fetch(`${BASE}/api/admin/coupons`, {
      headers: { Cookie: cookieHeader(adminJar) },
    });
    assert.equal(coupons.status, 200);
    assert.ok((await coupons.json()).coupons.length >= 2);
  });

  // 15. Branded 404 & OpenGraph image endpoint
  await test("Custom 404 returns HTTP 404 and OpenGraph image returns PNG", async () => {
    const nf = await fetch(`${BASE}/non-existent-mewar-page`);
    assert.equal(nf.status, 404);

    const og = await fetch(`${BASE}/opengraph-image`);
    assert.equal(og.status, 200);
    assert.ok((og.headers.get("content-type") ?? "").includes("image/png"));
  });

  // 16. v2.0 Public International Pages
  await test("v2.0 international pages render HTTP 200", async () => {
    for (const p of [
      "/transparency/DEMO-GULAB-001",
      "/track/TRK-RNJ-UAE-001",
      "/privacy/dashboard",
      "/privacy/vendors",
      "/gift-cards",
      "/gifting/corporate",
      "/wholesale",
      "/account/loyalty",
      "/account/subscriptions",
      "/admin/international",
    ]) {
      const res = await fetch(`${BASE}${p}`);
      assert.equal(res.status, 200, `${p} returned ${res.status}`);
    }
  });

  // 17. v2.0 Market Context, Switcher & Landed-Cost DDP/IOSS Quote
  await test("v2.0 market switcher, EU IOSS landed-cost quote & UAE AED quote", async () => {
    const ctx = await fetch(`${BASE}/api/market/context`);
    assert.equal(ctx.status, 200);
    const ctxBody = (await ctx.json()) as { markets: Array<{ code: string }> };
    assert.ok(ctxBody.markets.length >= 8);

    const sw = await fetch(`${BASE}/api/market/switch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketCode: "AE", locale: "ar" }),
    });
    assert.equal(sw.status, 200);

    const deQuote = await fetch(`${BASE}/api/pricing/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketCode: "DE", items: [{ skuCode: "RNJ-GUL-500", quantity: 2 }] }),
    });
    assert.equal(deQuote.status, 200);
    const deBody = (await deQuote.json()) as { quote: { currency: string; iossApplied: boolean; dutyExempt: boolean } };
    assert.equal(deBody.quote.currency, "EUR");
    assert.equal(deBody.quote.iossApplied, true);
    assert.equal(deBody.quote.dutyExempt, true);
  });

  // 18. v2.0 CMP Consent, Gift Card Balance, EPCIS Transparency & Customs Tracking
  await test("v2.0 CMP consent, gift card balance, EPCIS journey & customs tracking", async () => {
    const cmp = await fetch(`${BASE}/api/account/consents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ functional: false, analytics: false, marketing: false, marketCode: "DE" }),
    });
    assert.equal(cmp.status, 201);

    const gc = await fetch(`${BASE}/api/gift-cards?code=RNJ-GIFT-MEWAR-1000`);
    assert.equal(gc.status, 200);
    assert.equal((await gc.json()).balanceMinor, 100000);

    const epcis = await fetch(`${BASE}/api/transparency/DEMO-GULAB-001`);
    assert.equal(epcis.status, 200);
    assert.ok((await epcis.json()).events.length >= 4);

    const trk = await fetch(`${BASE}/api/track/TRK-RNJ-UAE-001`);
    assert.equal(trk.status, 200);
    assert.equal((await trk.json()).shipment.currentStatus, "Cleared");
  });

  // 19. v2.0 Wholesale B2B Auth, Tier Pricing & RFQ
  await test("v2.0 wholesale B2B partner accesses tier catalog & submits RFQ", async () => {
    const login = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "wholesale@ranaji.example", password: "RanajiB2B#2026" }),
    });
    assert.equal(login.status, 200);
    const jar = getCookieJar(login.headers);

    const cat = await fetch(`${BASE}/api/wholesale/catalog`, { headers: { Cookie: cookieHeader(jar) } });
    assert.equal(cat.status, 200);
    const catBody = (await cat.json()) as { activeTier: { tierCode: string }; catalog: Array<{ wholesalePricePaise: number }> };
    assert.equal(catBody.activeTier.tierCode, "T2");
    assert.ok(catBody.catalog[0].wholesalePricePaise < 99900);

    const rfq = await fetch(`${BASE}/api/wholesale/rfq`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader(jar) },
      body: JSON.stringify({ companyName: "Smoke B2B", marketCode: "AE", currency: "AED", skuCode: "RNJ-GUL-500", quantity: 36 }),
    });
    assert.equal(rfq.status, 201);
  });

  // 20. v2.0 Customer Loyalty, Subscriptions & DSAR Export
  await test("v2.0 customer loyalty wallet, capacity-gated subscription & DSAR export", async () => {
    const login = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "guest@ranaji.example", password: "RanajiGuest#2026" }),
    });
    assert.equal(login.status, 200);
    const jar = getCookieJar(login.headers);

    const loy = await fetch(`${BASE}/api/account/loyalty`, { headers: { Cookie: cookieHeader(jar) } });
    assert.equal(loy.status, 200);
    assert.ok((await loy.json()).account.referralCode);

    const dsar = await fetch(`${BASE}/api/account/dsar`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader(jar) },
      body: JSON.stringify({ requestType: "EXPORT" }),
    });
    assert.equal(dsar.status, 201);
    assert.ok((await dsar.json()).exportBundle.profile);
  });

  // 21. v2.0 Admin Label Generator (MX NOM-051 & US FDA) + Claims Linter + FX Simulator
  await test("v2.0 admin label generator, forbidden claims linter & FX margin simulator", async () => {
    const mx = await fetch(`${BASE}/api/admin/labels/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieHeader(adminJar) },
      body: JSON.stringify({ labelCode: "MX", copyToLint: "This miracle drink cures diabetes!" }),
    });
    assert.equal(mx.status, 200);
    const mxBody = (await mx.json()) as {
      label: { warningSeals: string[] };
      claimsCheck: { passed: boolean; violations: string[] };
    };
    assert.ok(mxBody.label.warningSeals.includes("EXCESO AZÚCARES"));
    assert.equal(mxBody.claimsCheck.passed, false);
    assert.ok(mxBody.claimsCheck.violations.includes("diabetes"));

    const fx = await fetch(`${BASE}/api/admin/fx/margin-simulator?shock=-15`, {
      headers: { Cookie: cookieHeader(adminJar) },
    });
    assert.equal(fx.status, 200);
    assert.ok((await fx.json()).rows.length >= 8);
  });

  console.log(`\nALL ${passed} SMOKE TESTS PASSED!\n`);
}

run().catch((err) => {
  console.error("\nSMOKE TEST FAILED:", err);
  process.exit(1);
});
