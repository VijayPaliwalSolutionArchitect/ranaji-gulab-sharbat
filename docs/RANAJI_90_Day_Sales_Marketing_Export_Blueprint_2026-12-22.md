# RANAJI Gulab Sharbat — 90-Day Sales, Marketing & Export Growth Blueprint

**Document ID:** `RNJ-GTM-90D-2026-12-22`  
**Date:** 2026-12-22  
**Role Lens:** Global FMCG Brand Director & D2C E-Commerce Growth Architect  
**Target Markets:** India (Domestic) · UAE/GCC · UK · USA · Canada · Global Diaspora  
**Platform Alignment:** RANAJI Digital Brand & Commerce Platform (`v3.0 MASTER`)

---

> [!IMPORTANT]
> **Commercial, Legal & Capacity Guardrails (Non-Negotiable):**
> 1. **Supply-Constrained Growth (`<100 L/month`):** Current Nathdwara small-batch capacity is under `100 L/month` (~200 × 500 ml bottles/month). Acquisition spend and wholesale commitments **must** respect the `CapacityAllocation` priority order: *(1) Committed B2B/standing orders → (2) Active subscriptions → (3) Paid gift orders with committed dates → (4) New D2C → (5) Waitlist invites* (`/shop` + waitlist alerts). Never run uncapped paid ads that outrun bottle inventory.
> 2. **Claims & Regulatory Hygiene:** Zero medical, therapeutic, cooling-cure, or "immunity/gut/skin-healing" claims anywhere in ads, Reels, emails, or marketplaces (enforced by `src/server/modules/compliance.ts` and FSSAI / FDA / UK HFSS / EFSA rules). Frame wellness strictly as **aromatic botanical refreshment and mindful culinary ritual**. Never use uncertified "organic" or "chemical-free" claims unless backed by an active `ComplianceDocument`.
> 3. **Honest Disclosures:** Keep added sugar disclosed cleanly, respect `₹999 / 500 ml` as the active pilot price hypothesis until CA/cost sign-off, never fabricate customer reviews, star counts, or fake countdown timers, and clear pre-launch FSSAI/label/stability gates per target export country before opening cross-border checkout.

---

## Executive 90-Day Rollout Architecture

| Phase | Days | Core Commercial Objective | Primary Channels |
| :--- | :--- | :--- | :--- |
| **Phase 1: Ignition & Proof** | **Days 1–30** | Convert warm India D2C + hospitality pilots; build UGC & creator recipe library; lock Meta/Google Merchant feeds | Direct Storefront, Meta Retargeting, Search/Shopping, HoReCa Outreach (100 venues), WhatsApp Flows |
| **Phase 2: Velocity & Gifting** | **Days 31–60** | Scale AOV via Gift Studio & Festive Boxes; activate NRI gifting-to-India (`CHK-06`); onboard first UAE/UK/US ethnic & gourmet distributors | Meta Prospecting + Reels, Google Shopping (`/api/feeds/google-merchant`), Corporate Gifting (`/gifting/corporate`), Amazon India/UAE prep |
| **Phase 3: Cross-Border Scale** | **Days 61–90** | Launch international marketplaces (Amazon Global / Etsy Artisanal Gifts / specialty grocers), lock recurring subscriptions & B2B standing orders | UAE/UK/US/CA D2C DDP (`/track/[code]`), Distributor MOQ POs, Seasonal Campaign Tentpoles |

---

## 1. Brand Storytelling & Premium Positioning

### 1.1 Strategic Reframe: Beyond "Summer Cooler"
Most heritage Indian syrups are trapped in a **seasonal commodity cage** (low margin, summer-only spike, plastic bottles, synthetic essence). **RANAJI** escapes that cage by owning four year-round occasions at luxury-artisan pricing:

| Occasion Pillar | Old Category Frame | RANAJI Premium Positioning | Live Platform Proof Point |
| :--- | :--- | :--- | :--- |
| **1. Botanical Zero-Proof Mixer** | Sweet pink drink for heat | Craft bar-grade **Chaitri Gulab botanical concentrate** for sparkling spritzes, tonic infusions & plated mocktails | `/recipes`, `/taste-finder`, `/wholesale/pour-cost` |
| **2. Gourmet Culinary & Dessert Finisher** | Falooda/milk flavoring only | Chef's finishing syrup for artisanal gelato, panna cotta, pistachio cakes, iced matcha/lattes & morning lassi | `/recipes` + batch-matched QR recipes on `/trace` |
| **3. Keepsake Cultural Gifting** | Generic festive sweet box | Heirloom-grade **Nathdwara craft gift** with zero-price recipient delivery scheduling & custom keepsake note | `/gift-studio` + `/gift/[token]` + `/gifting/corporate` |
| **4. Mindful Botanical Refreshment** | Sugary nostalgia | Small-batch **Chaitri rose craft** from maker partner **Kishorebhai Mukutwala** with QR batch provenance & public redacted CoA | `/making`, `/trace`, `/transparency/[batchCode]/coa` |

**Core Narrative Spine:**  
*"Born in Nathdwara, Mewar. Crafted in small batches (<100 L/month) with family maker Kishorebhai Mukutwala. Every bottle carries a verifiable batch code, honest ingredient provenance, and a sensory bridge between Mewar hospitality and the modern global table."*

---

### 1.2 Three High-Converting Ad & Landing Page Hooks

#### (a) Indian Domestic Buyers (Urban Affluent, 25–48, Tier-1/Tier-2)
- **Hook Headline:** *"Stop serving synthetic pink syrup to guests you care about."*
- **Sub-hook / Copy:** *"Crafted in Nathdwara in batches under 100 L/month with maker Kishorebhai Mukutwala. Luminous Chaitri Gulab concentrate — scan the QR on every bottle to inspect its exact batch journey and lab values. Pour with chilled sparkling water, cold milk, or festive desserts."*
- **Primary CTA:** `Try Taste Finder →` (`/taste-finder`) or `Shop 500 ml Pilot Batch` (`/product/chaitri-gulab` · use `MEWAR10` on orders `≥ ₹999`)

#### (b) Global NRI & Diaspora Families (US, UK, Canada, UAE, Singapore, Australia)
- **Hook Headline:** *"Send the real taste of Mewar home — or pour it at your table abroad."*
- **Sub-hook / Copy:** *"Miss the unmistakable aroma of Chaitri roses at family celebrations? Design a RANAJI Keepsake Gift Box online — we message your loved ones privately so they enter their own delivery address and date, with zero prices shown. Or ship DDP straight to Dubai, London, Toronto & New York."*
- **Primary CTA:** `Design a Gift Box →` (`/gift-studio`) or `Switch Market & Currency` (`MarketSwitcher`)

#### (c) Non-Indian International Gourmet & Mocktail Enthusiasts (Zero-Proof / Craft Bar / Foodies)
- **Hook Headline:** *"Move over, elderflower. Meet India's small-batch Chaitri Rose concentrate."*
- **Sub-hook / Copy:** *"Thirty millilitres transforms soda water, tonic, espresso, or vanilla bean gelato into a ruby-rose botanical ritual. Small-batch crafted in Rajasthan, batch-traceable by QR, and built for zero-proof entertaining."*
- **Primary CTA:** `Calculate Your Pour & Pairings →` (`/taste-finder` · `/recipes`)

---

## 2. D2C E-Commerce Sales Engine (Immediate Revenue)

### 2.1 Meta (Instagram/Facebook) & Google Shopping Ads

#### Feed Plumbing Already Live on Your Platform
- **Google Merchant XML Feed:** `/api/feeds/google-merchant` (verified GTIN/price/availability parity)
- **Meta Catalog JSON Feed:** `/api/feeds/meta-catalog`
- **Consent Gating:** CMP-compliant (`ConsentBanner` + Consent Mode v2 hashed server events)

#### Meta Ads Campaign Structure (Daily Pilot Budget Split: 60% Prospecting / 25% Retargeting / 15% Gifting)
1. **Campaign 1 — Broad + Interest Prospecting (CBO):**
   - *Ad Set A (India Tier-1 Luxury Foodies):* Interests in specialty coffee, artisanal mithai, zero-proof mocktails, gourmet gifting (`Mumbai`, `Delhi NCR`, `Bengaluru`, `Jaipur`, `Udaipur`, `Ahmedabad`, `Hyderabad`).
   - *Ad Set B (Diaspora Gifting):* Expat/NRI signals in `UAE`, `UK`, `US`, `Canada`, `Singapore` targeting *India-bound gifting* (`/gift-studio`) — zero export customs friction while scaling global revenue immediately!
   - *Ad Set C (Craft Mocktail & Culinary):* Specialty barware, Monin/Fever-Tree/Seedlip affinities, baking & dessert lovers.
2. **Campaign 2 — Dynamic Catalog Retargeting (DPA via `/api/feeds/meta-catalog`):**
   - *Audience:* Viewed PDP / Added to Cart / Used `/taste-finder` in last 14 days without purchase.
   - *Offer:* First-order `MEWAR10` (`10% off ≥ ₹999`) or `FESTIVE150` (`₹150 off ≥ ₹1,500`) — clean, honest pricing with zero fake urgency timers.
3. **Campaign 3 — Warm Engagement & Social Proof Education:**
   - *Audience:* Reel viewers (50%+), IG profile engagers, QR trace explorers.
   - *Angle:* Maker story (`Kishorebhai Mukutwala`), public CoA transparency (`/transparency/DEMO-GULAB-001/coa`), and 3-way pour demos.

#### 3 High-Converting Reels / UGC Scripts (15–30 Seconds)

| Script | Visual Hook (0–3s) | Body (3–20s) | CTA (20–30s) |
| :--- | :--- | :--- | :--- |
| **1. "30 ml Spritz Ritual"** | Close-up slow-mo pour of luminous Chaitri Rose Red concentrate into crushed ice + sparkling water | *"No bartender needed. 30 ml RANAJI Chaitri Gulab, chilled soda, fresh lime twist, crushed mint. Crafted in Nathdwara in batches under 100 L/mo — not synthetic essence."* | *"Tap Shop or find your pour on /taste-finder."* |
| **2. "Rose Pistachio Iced Latte"** | Glass of iced milk swirling ruby-rose ribbons over espresso | *"Your 4 PM cafe upgrade at home: 15 ml RANAJI concentrate + cold milk + double espresso + crushed pistachios. One 500 ml bottle makes 16+ cafe serves."* | *"Order pilot batch with MEWAR10."* |
| **3. "The Zero-Price NRI Gift"** | Unboxing keepsake box + scanning bottle QR to reveal CoA & batch journey | *"Sending gifts to family in India without guessing their current address? Pick a RANAJI Gift Box, send a private link — they enter their address & date, zero prices shown."* | *"Create your keepsake link on /gift-studio."* |

#### Google Ads Structure
- **Brand Search (Exact/Phrase):** `"ranaji gulab sharbat"`, `"chaitri gulab sharbat"`, `"nathdwara rose sharbat"`.
- **High-Intent Non-Brand Search:** `"artisan rose syrup india"`, `"luxury rose sharbat gift box"`, `"natural rose syrup for mocktails"`, `"rose concentrate for cafes"` (exclude `"wholesale cheap"`, `"bulk artificial essence"`).
- **Performance Max / Standard Shopping:** Driven by `/api/feeds/google-merchant`, segmented by SKU (`500 ml`, `Gift Box`). Pause/throttle automatically when monthly `CapacityAllocation` hits 85%.

---

### 2.2 Average Order Value (AOV) Boosters & Repeat Hooks

| Offer / Mechanism | Target AOV Lift | Platform Feature Used |
| :--- | :--- | :--- |
| **Two-Bottle Family Ritual Pack** (2 × 500 ml) | `₹999 → ₹1,848+` (unlocks `FESTIVE150`) | Cart Drawer + `FESTIVE150` (`₹150 off ≥ ₹1,500`) |
| **Home Mixologist / Hosting Trio** (500 ml Chaitri Gulab + Recipe Cards + Gift Box) | `₹2,200+` | `BomComponent` bundle (`/shop` + `/gift-studio`) |
| **Subscribe & Save (Every 30/45/60 Days)** | Predictable MRR + capacity reservation | `/account/subscriptions` (capacity-gated `SCM-04`, ≤2-click cancel compliant) |
| **Digital Gift Cards** (`₹1,000` / `₹2,500` / `₹5,000`) | Zero shipping friction, instant gifting | `/gift-cards` (`RNJ-GIFT-MEWAR-1000` pattern) |
| **Scan-to-Reorder Loop** | Repeat conversion from physical bottle | Bottle QR → `/trace` → one-tap reorder + freshness tracker (`ORD-04`) |

---

### 2.3 WhatsApp & Email Retention Flows

> *Requirement:* Trigger WhatsApp Business templates only after explicit opt-in (`IDN-01` / DLT / Meta-approved templates) and honour CMP consent preferences.

1. **Abandoned Cart Recovery Flow (3 Touches):**
   - *+45 mins (WhatsApp/Email):* Helpful cart reminder + pincode ETA check (`/api/shipping/check`).
   - *+18 hours (Email):* *"How 1 bottle pours 16+ drinks"* — 3-recipe visual card + QR CoA trust proof (`/transparency/[batchCode]/coa`).
   - *+48 hours (WhatsApp/Email):* Clean `MEWAR10` (`10% off ≥ ₹999`) incentive for first-time buyers + COD/UPI express checkout link (`CHK-02`/`CHK-03`).
2. **Post-Purchase Ritual Onboarding (Days 0, 3, 10, 24):**
   - *Day 0:* Order confirmation + GST invoice (`/account/orders/[id]/invoice`) + batch traceability preview.
   - *Day 3 (Delivery Day):* *"3 First-Pour Recipes"* (Sparkling Gulab Spritz, Mewar Rose Milk, Vanilla Gelato Drizzle).
   - *Day 10:* Invite buyer to scan their bottle QR (`/trace`) to inspect batch journey & CoA — and leave an **honest, moderated review** (no incentivized fake 5-star gating).
   - *Day 24:* Honest freshness & replenish nudge based on `ORD-04` dilution consumption math (`1-click reorder`).
3. **Festival & Seasonal Reorder Campaigns:**
   - Trigger 18 days prior to major gifting windows (Holi, Eid, Rakhi, Diwali, Winter Weddings) pointing to `/gift-studio` and `/gifting/corporate`.

---

## 3. B2B, HoReCa & Corporate Gifting Sales

### 3.1 Target Segments & Closing Playbook
- **Luxury Heritage Hotels & Palaces** *(Udaipur, Jaipur, Jodhpur, Goa, Mumbai, Dubai)*: Welcome-drink ritual ("A Taste of Mewar on arrival"), minibar SKU, dessert trolley drizzle.
- **Specialty Cafes, Roasteries & Zero-Proof Bars:** Signature seasonal menu item (*"Chaitri Rose Tonic"*, *"Iced Gulab Matcha"*).
- **Luxury Wedding Planners & Trousseau Curators:** Custom-sleeved keepsake boxes for *Mehendi* / welcome hampers (using `/gift-studio` + `/gifting/corporate`).
- **Corporate Gifting Buyers (Tech, Finance, Law, Real Estate):** Diwali/New Year/Client-appreciation hampers with QR provenance story.

**Closing Wedge — Lead With Economics, Not Flavour Alone:**  
Always direct hospitality buyers to **`/wholesale/pour-cost`**. Using real numbers (`500 ml` bottle at `₹779` wholesale / `30 ml` pour = `16 servings`, `₹48.69` concentrate cost/serve, `₹240` menu price = **`79.7%` gross pour margin** and `₹3,840` revenue per bottle) turns a tasting pitch into an instant CFO-approved menu addition.

---

### 3.2 Ready-to-Send B2B Pitch Email Template

**Subject:** `A 79.7% margin Mewar welcome drink & mocktail ritual for [Hotel / Cafe Name]`

> Hi [First Name],
>
> I'm reaching out from **RANAJI (`मेवाड़ का गुलाब शरबत`)** — a small-batch Chaitri Gulab rose sharbat concentrate crafted in **Nathdwara, Mewar** with family maker Kishorebhai Mukutwala.
>
> Unlike synthetic bar syrups, RANAJI is produced in controlled batches (`<100 L/month`) with bottle-level QR traceability and redacted lab/CoA transparency. More importantly for your beverage P&L, one `500 ml` bottle delivers **16 × 30 ml pours** — letting your bar or welcome-desk serve a signature *Chaitri Rose Spritz* or *Rose Pistachio Cold Brew* at roughly **₹49 concentrate cost per glass** (~79.7% gross pour margin at a ₹240 menu price).
>
> You can test your exact glass economics live on our calculator here:  
> **Pour-Cost & Margin Calculator:** `[SITE_URL]/wholesale/pour-cost`
>
> Would you be open to us sending a **complimentary 2-bottle tasting & menu trial kit** for your beverage director this week? You can also submit a custom volume or corporate/wedding hamper enquiry directly via our wholesale desk (`[SITE_URL]/wholesale`).
>
> Warm regards,  
> **[Sender Name]**  
> RANAJI · Nathdwara, Mewar, Rajasthan  
> `[EMAIL]` · `[WHATSAPP_NUMBER]`

---

### 3.3 Ready-to-Send B2B WhatsApp Outreach Template

> Namaste [Name] ji, this is [Sender Name] from **RANAJI (Nathdwara, Mewar)**.
>
> We craft small-batch **Chaitri Gulab Sharbat** (`<100 L/month`) built specifically for luxury welcome drinks, cafe rose lattes, zero-proof bar menus & wedding hampers — with bottle-level QR batch traceability.
>
> At **₹48.69/serve** (`16 pours` per `500 ml` bottle), venues typically see **~79% pour margin** on a ₹240 mocktail/spritz.
>
> 1. Run your menu math: `[SITE_URL]/wholesale/pour-cost`
> 2. Inspect batch CoA: `[SITE_URL]/transparency/DEMO-GULAB-001/coa`
>
> May I send a tasting kit or share our tiered HoReCa / gifting quote (`T1–T3`)?

---

## 4. International Expansion & Marketplace Strategy

### 4.1 Phased Export Gate (Platform-Aligned)

| Wave | Markets | Tax / Regulatory Plumbing Ready in Platform | Pre-Launch Gate Before Ad Spend |
| :--- | :--- | :--- | :--- |
| **Wave 1 (Days 1–45)** | **India + NRI Gift-to-India** | GST invoice, UPI/COD risk check, `/gift-studio` recipient link | FSSAI licence + CA-verified HSN/GST rate |
| **Wave 2 (Days 31–75)** | **UAE / GCC & Singapore** | `AE`/`SG` `PriceBook`s, **Arabic RTL** (`ar`), Halal/Nutri-Grade prep, `/track/[code]` | Valid Halal cert (`ComplianceDocument`), dual EN/AR label PDF, Dubai 3PL / courier |
| **Wave 3 (Days 60–90+)** | **UK, EU, USA, Canada, AU** | IOSS/DDP landed-cost engine, `EN/DE/FR` locales, US FDA & EU FIC label generator | FDA facility reg + FSVP importer (US), EU RP & 30-day lowest price rules |

---

### 4.2 International Marketplaces Playbook (Alongside D2C Site)

1. **Amazon Global (Amazon.in → Amazon.ae → Amazon.co.uk → Amazon.com):**
   - **Listing Architecture:** Front-load high-volume search terms in Title (`RANAJI Chaitri Rose Sharbat Concentrate 500ml — Heritage Mewar Floral Syrup for Mocktails, Milk, Lattes & Desserts | Glass Bottle | Batch QR Traceable`).
   - **A+ Content Modules:** Module 1 (Nathdwara provenance & Kishorebhai craft), Module 2 (4-Way Pour Matrix: Spritz / Milk / Latte / Gelato), Module 3 (Comparison vs synthetic syrups — no uncertified medical claims), Module 4 (Scan QR for CoA).
   - **GS1 GTIN Gate (`CHN-05`):** Ensure official GS1 EAN-13/UPC barcodes are allocated per pack level before FBA/FBM upload.
   - **Review Discipline:** Use Amazon Vine / Request-a-Review automation only — never paid or fake reviews.
2. **Etsy (Artisanal Gifting — US, UK, CA, AU):**
   - Position RANAJI strictly as **Handcrafted Indian Artisanal Keepsake Gift Boxes** (wedding favors, Diwali hampers, housewarming gifts) using `/gift-studio` box configurations and zero-price gift notes.
3. **Regional Ethnic & Specialty Grocers:**
   - *UK:* Ocado specialty aisle / Indian fine-food grocers (London/Leicester/Birmingham).
   - *USA/Canada:* Patel Brothers / Subzi Mandi (diaspora volume) + **Faire** & **RangeMe** for independent gourmet cheese/cocktail boutiques.
   - *UAE:* Spinneys / Choithrams specialty beverage buyers + Dubai hospitality distributors.

---

### 4.3 Attracting International Ethnic Distributors & Boutique Importers (UAE, UK, US, AU)
1. **Export-Ready Digital Data Room:** Send importers ONE link bundle: `/wholesale` (tiered `T1/T2/T3` pricing + MOQ), `/wholesale/pour-cost`, `/transparency/[batchCode]/coa` (redacted CoA + stability protocol), and `/admin/international` label-compliance readiness (FDA Nutrition Facts / EU per-100ml + 14 allergens / GCC EN-AR / AU FSANZ).
2. **Low-Friction Trial MOQ:** Offer a **Trial Pallet / Air-Sample Starter Pack** (e.g., 24–48 × 500 ml bottles) with a 100% credit toward the first container/3PL replenishment order.
3. **Co-Branded Traceability Hook:** Pitch exclusive city/region importers on co-branded hospitality menus (`HOS-02` menu kit) and QR batch provenance (`TRC-12`) so their retail accounts can prove authenticity on shelf.
4. **Sourcing Channels:** Target Gulfood (Dubai), Specialty & Fine Food Fair (London), Fancy Food Show (NYC/SF) buyer directories + LinkedIn outreach to *Specialty Beverage Category Buyers* & *South Asian Fine Food Importers*.

---

## 5. Influencer, PR & Festive Calendar Activation

### 5.1 Micro-Creator Seeding Strategy (Zero Cash-Burn Pilot)
Target **30 micro-creators/month** (5k–75k followers — highest engagement per rupee, zero celebrity waste):
- **Cohort A — Craft Mixologists & Home Bartenders (10/mo):** Send 1 bottle + bar spoon/recipe zine; ask for 1 honest zero-proof spritz Reel.
- **Cohort B — Dessert, Baking & Specialty Coffee Creators (10/mo):** Hook on *Iced Rose Pistachio Latte*, *Rose Tres Leches*, and *Gelato Drizzle*.
- **Cohort C — Heritage, Wedding & NRI Lifestyle Creators (10/mo):** Focus on keepsake unboxing and `/gift-studio` recipient-link gifting.
- **Creator Rules (`MKT-15`):** Capture explicit UGC usage rights in `MediaAsset`, enforce ASCI/ASA/FTC paid/gifted partnership disclosures, and provide unique creator codes rather than generic `MEWAR10` to track true contribution margin.

### 5.2 12-Month Seasonal & Festive Campaign Calendar

| Window | Cultural / Seasonal Moment | Primary Markets | Hero Offer & Narrative |
| :--- | :--- | :--- | :--- |
| **Jan – Feb** | **Valentine's & Winter Weddings** | India, UK, US, UAE | *Chaitri Rose Keepsake Box* (`/gift-studio`), wedding welcome hampers (`/gifting/corporate`) |
| **Feb – Mar** | **Ramadan & Eid-ul-Fitr** | UAE/GCC, India, UK, SG | *Iftar Botanical Refreshment & Eid Gifting* — zero-alcohol celebratory rose sharbat & milk rituals (AR-RTL storefront active!) |
| **Mar** | **Holi & Spring Harvest** | India, US, UK, CA | *Thandai & Rose Spritz Collection* — festive family multi-packs (`FESTIVE150`) |
| **Apr – Jun** | **Peak Indian Summer & Chaitri Harvest** | India (All-India) | *Chaitri Rose Harvest Story* (`/making`), 16-pour value, iced coolers & café partnerships |
| **Jul – Aug** | **Raksha Bandhan & Independence Gifting** | India + Global NRI | *NRI Sibling Keepsake Link* (`/gift-studio` → `/gift/[token]` zero-price recipient delivery across India) |
| **Sep – Nov** | **Navratri, Diwali & Corporate Gifting Peak** | All 8 Markets | **Q4 Revenue Super-Cycle** — pre-allocate `CapacityAllocation` 45 days ahead; B2B corporate hampers + luxury hotel menus |
| **Dec** | **Holiday Entertaining & Dry-January Prep** | US, UK, CA, AU, UAE | *Zero-Proof Holiday Spritz* + *Dry January Botanical Bar Kit* for non-Indian gourmet audiences |

---

## 6. 90-Day Weekly Execution Checklist & KPI Scoreboard

### Weekly Sprint Plan
- **Weeks 1–2 (Foundation):** Verify FSSAI/CA HSN gates; publish `/api/feeds/google-merchant` & `/api/feeds/meta-catalog` to Ad Managers; audit `MEWAR10` & `FESTIVE150`; send first 25 HoReCa pitches with `/wholesale/pour-cost`.
- **Weeks 3–4 (Ignition):** Ship 30 creator seeding boxes; launch Meta Prospecting + Retargeting + Google Brand/Shopping; turn on WhatsApp/Email abandoned-cart & Day-3 recipe flows.
- **Weeks 5–8 (Velocity & NRI Gifting):** Scale top-performing Reels UGC; launch NRI `/gift-studio` campaigns targeting UAE/UK/US/CA diaspora sending to India; qualify 5–10 UAE/UK/US specialty importers via `/wholesale` RFQ.
- **Weeks 9–12 (Scale & Lock-In):** Activate subscription replenishment nudges (`ORD-04`), finalize Amazon Global / Etsy listings (post-GTIN & market compliance sign-off), and review unit economics per market in `/admin/international` + `/admin/enterprise`.

### Target 90-Day KPI Scoreboard (Aligned to `v3.0 MASTER` North Stars)

| Metric | 90-Day Target | Where Measured |
| :--- | :--- | :--- |
| **PDP → Add-to-Cart / ATC → Paid** | `≥ 12%` / `≥ 55%` (India), `≥ 35%` (Intl DDP) | Platform analytics + checkout funnel |
| **Payment Success (UPI / Cards)** | `≥ 92%` / `≥ 88%` | Checkout / payment webhooks |
| **COD RTO Rate** | `≤ 8%` | `CodRiskScore` + OTP gate (`CHK-02`/`CHK-05`) |
| **Capacity Utilization Discipline** | `100%` within `<100 L/month` cap (`0` oversell) | `CapacityAllocation` board (`/admin/enterprise`) |
| **B2B / HoReCa Sample-to-Order** | `100` outreach → `20` tasting kits → `5–8` active accounts | `/wholesale` + `/wholesale/pour-cost` |
| **Claims & Compliance Leakage** | `0` uncertified medical/eco claims | `compliance.ts` claims linter |
