# RANAJI Digital Brand & Commerce Platform — PRD v0.9
**Date:** 19 December 2026 · **Brand:** RANAJI (working name; trademark pending)

## Vision
Premium mobile-first Chaitri Gulab brand experience for Nathdwara/Mewar. Combine interactive 3D product storytelling, small e-commerce, JWT customer login, bottle traceability and a product assistant.

## Known constraints
- Manufacturer price ₹800–₹1,100/L; confirm inclusions.
- Supplier shelf-life range 6–12 months; validate before label.
- Current formulation contains added sugar.
- Private-label rights agreed in principle; execute supplier agreement and regulatory checks.
- Capacity below 100 L/month; enforce stock/order caps.
- ₹999/500 ml is a test hypothesis, not approved pricing.

## MVP pages
Home (3D hero); Product; Our Story/Making; Shop; Cart/Checkout; Login/Register/Account; Trace Bottle; Hospitality Enquiry; floating product assistant; legal/support pages.

## Design
Modern Mewar Luxury: deep wine/burgundy, rose, warm ivory, antique gold, restrained botanical details. Real GLB/GLTF bottle; touch/pointer rotate, subtle scroll motion, lazy-loaded WebGL, static image fallback and reduced-motion support. Final 3D pack must match physical packaging.

## Architecture
- Next.js App Router + TypeScript + React; Tailwind/design tokens.
- Three.js via React Three Fiber + Drei; Blender GLB/GLTF.
- ASP.NET Core Web API on supported .NET LTS (prefer .NET 10 LTS at build time), modular monolith.
- PostgreSQL + EF Core; Redis optional.
- ASP.NET Core Identity; short-lived JWT access token, rotating refresh token, hashed server-side refresh storage, HttpOnly Secure SameSite cookie or BFF session. Avoid long-lived localStorage bearer tokens.
- India-supported payment gateway; server-side verified/idempotent webhooks.
- Backend product assistant with approved FAQ retrieval; never expose model API key in browser.
- QR/barcode camera with feature detection; ZXing/WASM, image upload and manual fallback.
- Blob/object storage, structured logs, traces, metrics and audit events.

## Modules
Identity, Catalog, Cart, Orders, Payments, Inventory, Traceability, Content/Knowledge Base, Assistant, Hospitality Leads, Admin.

## Security
Validate JWT issuer/audience/expiry/algorithm; key rotation; refresh rotation and reuse detection; rate limits; email verification/reset; password hashing; CSRF protection for cookie state changes; CORS allowlist; security headers; server-side role enforcement and audit.

## Traceability
Use opaque first-party QR token for trace page. Use GS1 GTIN/EAN-13 for retail POS only after formal allocation. Do not encode personal or mutable batch data in QR. Native BarcodeDetector is limited availability; use capability detection and fallback to ZXing/WASM, upload or manual code. Trace API returns approved public batch facts only.

## Assistant
Knowledge base contains approved ingredients, nutrition, serving ratios, storage, shelf life, shipping, returns and maker story. No health claims or invented facts. Order lookup requires authenticated owner check. Unknown/allergen/food-safety questions escalate.

## Main entities
Customer, Address, Product, SKU, Inventory, Cart, CartItem, Order, OrderItem, Payment, Batch, TraceToken, KnowledgeDocument, ChatSession.

## API outline
POST `/api/auth/register|login|refresh|logout|forgot-password`; GET `/api/products`, `/api/products/{slug}`; POST `/api/cart/quote`, `/api/orders`; POST `/api/payments/create`, `/api/payments/webhook`; GET `/api/account/orders`, `/api/account/orders/{id}`; GET `/api/trace/{token}`, POST `/api/trace/lookup`; POST `/api/assistant/message`; POST `/api/hospitality/enquiries`.

## Delivery
Sprint 0 product/content audit and API contracts; Sprint 1 public pages + 3D; Sprint 2 commerce/payments/stock caps; Sprint 3 JWT/account; Sprint 4 traceability/admin; Sprint 5 assistant, analytics, QA and launch hardening.

## Launch dependencies
Trademark clearance; physical packaging and bottle model; verified ingredients/nutrition/serving ratio; validated shelf-life; FSSAI manufacturer/relabeller compliance; HSN/GST confirmation; shipping/returns; payment merchant; QR/GTIN process.

## Prototype disclaimer
Companion HTML is a visual review mockup. CSS bottle is not actual WebGL 3D; login, cart, scanner and chatbot are demo-only. Production needs actual GLB, backend APIs, JWT, payments, camera scanning and grounded AI retrieval.
