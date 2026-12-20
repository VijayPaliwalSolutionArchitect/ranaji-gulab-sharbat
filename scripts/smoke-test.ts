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

  // 10. Admin login can access overview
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
    const jar = getCookieJar(login.headers);
    const ov = await fetch(`${BASE}/api/admin/overview`, {
      headers: { Cookie: cookieHeader(jar) },
    });
    assert.equal(ov.status, 200);
    const body = (await ov.json()) as { kpis: { paidOrders: number } };
    assert.ok(body.kpis.paidOrders >= 1);
  });

  console.log(`\nALL ${passed} SMOKE TESTS PASSED!\n`);
}

run().catch((err) => {
  console.error("\nSMOKE TEST FAILED:", err);
  process.exit(1);
});
