"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Package,
  QrCode,
  Hotel,
  Sparkles,
  Boxes,
  History,
  Plus,
  Tag,
  MessageSquare,
  Star,
  Download,
  RefreshCw,
} from "lucide-react";
import QRCode from "qrcode";
import { useApp } from "@/components/AppProviders";
import { formatDate, formatINR } from "@/lib/format";
import { HOSPITALITY_STATUSES, ORDER_TRANSITIONS, OrderStatus } from "@/lib/constants";

type Tab = "overview" | "skus" | "orders" | "batches" | "coupons" | "hospitality" | "reviews" | "support" | "kb";

interface CapacityData {
  month: string;
  capLitres: number;
  usedLitres: number;
  remainingLitres: number;
  percentUsed: number;
  orderCount: number;
}

interface OverviewData {
  kpis: {
    orderCount: number;
    paidOrders: number;
    paidRevenuePaise: number;
    lowStockCount: number;
    pendingEnquiries: number;
    escalatedMessages: number;
    activeBatches: number;
    traceScans: number;
  };
  recentAudit: Array<{
    id: string;
    action: string;
    entityType: string;
    actorEmail: string | null;
    createdAt: string;
  }>;
}

interface SkuRow {
  id: string;
  sku: string;
  label: string;
  pricePaise: number;
  monthlyCapUnits: number;
  maxPerOrder: number;
  isPurchasable: boolean;
  status: string;
  product: { name: string };
  inventory: { available: number; reserved: number } | null;
}

interface OrderRow {
  id: string;
  orderNumber: string;
  guestEmail: string;
  status: OrderStatus;
  paymentStatus: string;
  grandTotalPaise: number;
  batchCodeAssigned: string | null;
  placedAt: string;
  items: Array<{ quantity: number; productNameSnapshot: string }>;
}

interface BatchRow {
  id: string;
  batchCode: string;
  originLocation: string;
  status: string;
  publicQaStatus: string;
  unitsProduced: number;
  manufacturedAt: string;
  product: { name: string };
  traceTokens: Array<{ publicHint: string; status: string; scanCount: number }>;
}

interface CouponRow {
  id: string;
  code: string;
  description: string;
  discountType: string;
  value: number;
  minOrderPaise: number;
  usedCount: number;
  usageLimit: number | null;
  isActive: boolean;
}

interface EnquiryRow {
  id: string;
  referenceCode: string;
  propertyName: string;
  contactName: string;
  city: string;
  estimatedMonthlyLitres: string;
  status: string;
  createdAt: string;
}

interface ReviewRow {
  id: string;
  productSlug: string;
  authorDisplay: string;
  rating: number;
  title: string;
  quote: string;
  verifiedPurchase: boolean;
  status: string;
}

interface SupportData {
  tickets: Array<{
    id: string;
    referenceCode: string;
    email: string;
    subject: string;
    source: string;
    priority: string;
    status: string;
    createdAt: string;
  }>;
  waitlist: Array<{
    id: string;
    productSlug: string;
    skuCode: string | null;
    email: string;
    city: string | null;
    createdAt: string;
  }>;
}

interface KbData {
  documents: Array<{ id: string; slug: string; title: string; category: string; content: string; version: number; status: string }>;
  escalations: Array<{ id: string; content: string; confidence: string; createdAt: string }>;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboardPage() {
  const { user, authLoading, showToast } = useApp();
  const [tab, setTab] = useState<Tab>("overview");
  const [capacity, setCapacity] = useState<CapacityData | null>(null);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [skus, setSkus] = useState<SkuRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [support, setSupport] = useState<SupportData | null>(null);
  const [kb, setKb] = useState<KbData | null>(null);
  const [issuedQr, setIssuedQr] = useState<{ token: string; url: string } | null>(null);

  const [newBatch, setNewBatch] = useState({
    batchCode: "",
    productSlug: "chaitri-gulab",
    skuCode: "RNJ-GUL-500",
    manufacturerName: "Kishorebhai Mukutwala",
    originLocation: "Nathdwara, Rajasthan",
    manufacturedAt: "2026-12-20",
    unitsProduced: 40,
    batchVolumeMl: 20000,
    qaSummary: "Pilot batch checked for colour, aroma and tamper-evident seal.",
  });

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    description: "",
    discountType: "PERCENT",
    value: 10,
    minOrderRupees: 999,
    usageLimit: 100,
  });

  const [newDoc, setNewDoc] = useState({
    slug: "",
    title: "",
    category: "SERVING",
    content: "",
    sourcePath: "/faq",
  });

  const loadAll = useCallback(async () => {
    if (!user || !["ADMIN", "OPERATOR"].includes(user.role)) return;
    const [cap, ov, sk, or, ba, co, ho, rv, sp, kbRes] = await Promise.all([
      fetch("/api/capacity").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/skus").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/orders").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/batches").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/coupons").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/hospitality").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/reviews").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/support").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/knowledge").then((r) => (r.ok ? r.json() : null)),
    ]);
    if (cap) setCapacity(cap as CapacityData);
    if (ov) setOverview(ov as OverviewData);
    if (sk) setSkus((sk as { skus: SkuRow[] }).skus);
    if (or) setOrders((or as { orders: OrderRow[] }).orders);
    if (ba) setBatches((ba as { batches: BatchRow[] }).batches);
    if (co) setCoupons((co as { coupons: CouponRow[] }).coupons);
    if (ho) setEnquiries((ho as { enquiries: EnquiryRow[] }).enquiries);
    if (rv) setReviews((rv as { reviews: ReviewRow[] }).reviews);
    if (sp) setSupport(sp as SupportData);
    if (kbRes) setKb(kbRes as KbData);
  }, [user]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function updateSkuStock(skuId: string, available: number) {
    const res = await fetch("/api/admin/skus", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skuId, available, reason: "Admin console update" }),
    });
    if (res.ok) {
      showToast("Stock updated & audited.");
      void loadAll();
    }
  }

  async function transitionOrder(orderId: string, status: OrderStatus) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status, note: "Updated via Admin Console" }),
    });
    const d = (await res.json()) as { error?: string };
    if (res.ok) {
      showToast(`Order moved to ${status}`);
      void loadAll();
    } else {
      showToast(d.error ?? "Invalid transition");
    }
  }

  async function assignBatch(orderId: string, batchCodeAssigned: string) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, batchCodeAssigned }),
    });
    if (res.ok) {
      showToast(`Assigned batch ${batchCodeAssigned} to order.`);
      void loadAll();
    }
  }

  async function expireStaleReservations() {
    const res = await fetch("/api/admin/orders/expire-stale", { method: "POST" });
    const d = (await res.json()) as { releasedCount?: number };
    if (res.ok) {
      showToast(`Released ${d.releasedCount ?? 0} expired stock reservations.`);
      void loadAll();
    }
  }

  async function createBatch(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newBatch, issueQrToken: true }),
    });
    const d = (await res.json()) as { issuedToken?: { rawToken: string }; error?: string };
    if (res.ok && d.issuedToken) {
      const origin = window.location.origin;
      const qrUrl = await QRCode.toDataURL(`${origin}/trace?code=${encodeURIComponent(d.issuedToken.rawToken)}`, {
        width: 220,
      });
      setIssuedQr({ token: d.issuedToken.rawToken, url: qrUrl });
      showToast("Batch created & opaque QR issued!");
      setNewBatch({ ...newBatch, batchCode: "" });
      void loadAll();
    } else {
      showToast(d.error ?? "Failed to create batch");
    }
  }

  async function bulkIssueTokens(batchId: string, batchCode: string, count = 10) {
    const res = await fetch(`/api/admin/batches/${batchId}/tokens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    });
    const d = (await res.json()) as {
      tokens?: Array<{ publicHint: string; rawToken: string; traceUrl: string }>;
    };
    if (res.ok && d.tokens) {
      downloadCsv(`${batchCode}-qr-tokens.csv`, [
        ["BatchCode", "PublicHint", "OpaqueToken", "TraceURL"],
        ...d.tokens.map((t) => [batchCode, t.publicHint, t.rawToken, t.traceUrl]),
      ]);
      showToast(`Issued ${d.tokens.length} QR tokens & downloaded print CSV.`);
      void loadAll();
    }
  }

  async function toggleBatchStatus(batchId: string, batchCode: string, current: string) {
    const next = current === "RECALLED" ? "RELEASED" : "RECALLED";
    if (
      next === "RECALLED" &&
      !window.confirm(`Are you sure you want to mark batch ${batchCode} as RECALLED? Customers scanning it will see a recall advisory.`)
    ) {
      return;
    }
    const res = await fetch("/api/admin/batches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId, status: next }),
    });
    if (res.ok) {
      showToast(`Batch set to ${next}`);
      void loadAll();
    }
  }

  async function saveCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCoupon.code.toUpperCase(),
        description: newCoupon.description,
        discountType: newCoupon.discountType,
        value: newCoupon.discountType === "FLAT" ? Math.round(newCoupon.value * 100) : newCoupon.value,
        minOrderPaise: Math.round(newCoupon.minOrderRupees * 100),
        usageLimit: newCoupon.usageLimit,
      }),
    });
    if (res.ok) {
      showToast("Coupon saved!");
      setNewCoupon({ code: "", description: "", discountType: "PERCENT", value: 10, minOrderRupees: 999, usageLimit: 100 });
      void loadAll();
    } else {
      showToast("Check coupon code and values.");
    }
  }

  async function toggleCoupon(id: string, isActive: boolean) {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    void loadAll();
  }

  async function moderateReview(id: string, status: "APPROVED" | "HIDDEN") {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    showToast(`Review ${status.toLowerCase()}.`);
    void loadAll();
  }

  async function updateTicketStatus(id: string, status: string) {
    await fetch("/api/admin/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    void loadAll();
  }

  async function updateEnquiryStatus(id: string, status: string) {
    const res = await fetch("/api/admin/hospitality", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Enquiry moved to ${status}`);
      void loadAll();
    }
  }

  async function saveKbDoc(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newDoc, status: "APPROVED" }),
    });
    if (res.ok) {
      showToast("Knowledge document published!");
      setNewDoc({ slug: "", title: "", category: "SERVING", content: "", sourcePath: "/faq" });
      void loadAll();
    } else {
      showToast("Check slug (lowercase-hyphen) and content length.");
    }
  }

  if (authLoading) {
    return <div className="mx-auto max-w-6xl px-6 py-24 text-sm">Verifying permissions…</div>;
  }

  if (!user || !["ADMIN", "OPERATOR"].includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-[var(--gold)]" />
        <h1 className="font-editorial mt-4 text-4xl text-[var(--wine)]">Restricted Console</h1>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">
          Sign in with an Admin or Operator account (<code>admin@ranaji.example</code> /{" "}
          <code>RanajiAdmin#2026</code>) to access operations.
        </p>
        <Link href="/login" className="btn-wine mt-6">Sign In</Link>
      </div>
    );
  }

  const tabs: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: History },
    { id: "skus", label: "Inventory", icon: Boxes },
    { id: "orders", label: "Orders", icon: Package },
    { id: "batches", label: "Batches & QR", icon: QrCode },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "hospitality", label: "Hospitality", icon: Hotel },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "support", label: "Tickets & Waitlist", icon: MessageSquare },
    { id: "kb", label: "Assistant KB", icon: Sparkles },
  ];

  // Aggregate visual counts for overview bars
  const maxScans = Math.max(
    1,
    ...batches.map((b) => b.traceTokens.reduce((s, t) => s + t.scanCount, 0))
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <div className="eyebrow">Operations Console · {user.role}</div>
          <h1 className="font-editorial mt-1 text-5xl text-[var(--wine)]">RANAJI Admin</h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Link
            href="/admin/international"
            className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--gold)] bg-[var(--bg-cream)] px-3 py-2 text-[10px] font-semibold tracking-wider text-[var(--wine)] uppercase hover:border-[var(--rose)]"
          >
            🌍 International Hub →
          </Link>
          <Link
            href="/admin/enterprise"
            className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--rose)] bg-[var(--wine)] px-3 py-2 text-[10px] font-semibold tracking-wider text-white uppercase hover:brightness-110"
          >
            ⚙ Enterprise v3 Hub →
          </Link>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-[10px] font-semibold tracking-wider uppercase cursor-pointer ${
                tab === t.id
                  ? "border-[#a8244b] bg-[#a8244b] text-white"
                  : "border-[var(--line)] hover:border-[var(--gold)]"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Monthly Pilot Capacity Meter */}
      {capacity && (
        <div className="mewar-card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-semibold text-[var(--wine)]">
              Monthly Pilot Production Capacity ({capacity.month})
            </div>
            <div className="font-mono text-[11px] text-[var(--ink-secondary)]">
              {capacity.usedLitres} L used / {capacity.capLitres} L cap ({capacity.remainingLitres} L remaining)
            </div>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-cream)]">
            <div
              className={`h-full transition-all ${capacity.percentUsed >= 85 ? "bg-[#a53142]" : "bg-[#b58a4a]"}`}
              style={{ width: `${Math.max(2, capacity.percentUsed)}%` }}
            />
          </div>
        </div>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && overview && (
        <div className="mt-8 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Orders", value: overview.kpis.orderCount },
              { label: "Paid Revenue", value: formatINR(overview.kpis.paidRevenuePaise) },
              { label: "Low Stock SKUs", value: overview.kpis.lowStockCount },
              { label: "Trace Scans", value: overview.kpis.traceScans },
              { label: "Paid Orders", value: overview.kpis.paidOrders },
              { label: "Released Batches", value: overview.kpis.activeBatches },
              { label: "Hospitality Leads", value: overview.kpis.pendingEnquiries },
              { label: "Assistant Escalations", value: overview.kpis.escalatedMessages },
            ].map((kpi) => (
              <div key={kpi.label} className="mewar-card p-5">
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                  {kpi.label}
                </div>
                <div className="font-editorial mt-2 text-3xl text-[var(--wine)]">{kpi.value}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Simple visual chart: Trace Scans by Batch */}
            <div className="mewar-card p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Trace Scans by Batch</h2>
              <div className="mt-4 space-y-3 text-xs">
                {batches.map((b) => {
                  const total = b.traceTokens.reduce((s, t) => s + t.scanCount, 0);
                  return (
                    <div key={b.id}>
                      <div className="flex justify-between">
                        <span className="font-mono font-semibold">{b.batchCode}</span>
                        <span>{total} scans</span>
                      </div>
                      <div className="mt-1 h-2 w-full rounded bg-[var(--bg-cream)]">
                        <div className="h-2 rounded bg-[#a8244b]" style={{ width: `${Math.round((total / maxScans) * 100)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mewar-card p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Recent Audit Events</h2>
              <div className="mt-4 max-h-60 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-[var(--line)]">
                    {overview.recentAudit.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2 font-mono font-semibold">{a.action}</td>
                        <td className="py-2 text-[var(--ink-secondary)]">{a.actorEmail ?? "system"}</td>
                        <td className="py-2 text-right text-[10px] text-[var(--ink-secondary)]">{formatDate(a.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SKUs & INVENTORY */}
      {tab === "skus" && (
        <div className="mewar-card mt-8 overflow-x-auto p-6">
          <h2 className="font-editorial text-2xl text-[var(--wine)]">SKUs &amp; Stock Caps</h2>
          <table className="mt-4 w-full text-left text-xs">
            <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
              <tr>
                <th className="py-2">SKU</th>
                <th className="py-2">Product</th>
                <th className="py-2">Price</th>
                <th className="py-2">Reserved</th>
                <th className="py-2">Available Stock</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {skus.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 font-mono font-semibold">{s.sku}</td>
                  <td className="py-3">{s.product.name} · {s.label}</td>
                  <td className="py-3">{formatINR(s.pricePaise)}</td>
                  <td className="py-3">{s.inventory?.reserved ?? 0}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <span className="w-8 font-semibold">{s.inventory?.available ?? 0}</span>
                      <button type="button" onClick={() => void updateSkuStock(s.id, (s.inventory?.available ?? 0) + 10)} className="rounded-xs border border-[var(--line)] px-2 py-0.5 text-[10px] hover:border-[var(--gold)] cursor-pointer">+10</button>
                      <button type="button" onClick={() => void updateSkuStock(s.id, Math.max(0, (s.inventory?.available ?? 0) - 5))} className="rounded-xs border border-[var(--line)] px-2 py-0.5 text-[10px] hover:border-[var(--gold)] cursor-pointer">−5</button>
                    </div>
                  </td>
                  <td className="py-3"><span className="rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] uppercase">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="mewar-card mt-8 overflow-x-auto p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Orders &amp; Batch Assignment</h2>
            <button type="button" onClick={() => void expireStaleReservations()} className="btn-outline !py-2">
              <RefreshCw className="h-3.5 w-3.5" /> Release Expired Holds
            </button>
          </div>
          {orders.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--ink-secondary)]">No orders yet.</p>
          ) : (
            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                <tr>
                  <th className="py-2">Order</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Batch Link</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Transition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {orders.map((o) => {
                  const nextStates = ORDER_TRANSITIONS[o.status] ?? [];
                  return (
                    <tr key={o.id}>
                      <td className="py-3 font-mono font-semibold">{o.orderNumber}</td>
                      <td className="py-3">{o.guestEmail}</td>
                      <td className="py-3 font-semibold">{formatINR(o.grandTotalPaise)}</td>
                      <td className="py-3">
                        <select
                          value={o.batchCodeAssigned ?? ""}
                          onChange={(e) => void assignBatch(o.id, e.target.value)}
                          className="rounded-xs border border-[var(--line)] bg-[var(--bg-surface)] px-2 py-1 text-[10px]"
                        >
                          <option value="">Unassigned</option>
                          {batches.map((b) => (
                            <option key={b.id} value={b.batchCode}>{b.batchCode}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3"><span className="rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] uppercase">{o.status}</span></td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {nextStates.map((st) => (
                            <button key={st} type="button" onClick={() => void transitionOrder(o.id, st)} className="rounded-xs border border-[var(--line)] px-2 py-1 text-[10px] hover:border-[var(--gold)] cursor-pointer">
                              → {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* BATCHES & BULK QR */}
      {tab === "batches" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="mewar-card overflow-x-auto p-6 lg:col-span-7">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Batches &amp; Trace Tokens</h2>
            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                <tr>
                  <th className="py-2">Batch</th>
                  <th className="py-2">Tokens</th>
                  <th className="py-2">Scans</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 font-mono font-semibold">{b.batchCode}</td>
                    <td className="py-3">{b.traceTokens.length}</td>
                    <td className="py-3">{b.traceTokens.reduce((s, t) => s + t.scanCount, 0)}</td>
                    <td className="py-3"><span className="rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] uppercase">{b.status}</span></td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => void bulkIssueTokens(b.id, b.batchCode, 10)} className="rounded-xs border border-[var(--line)] px-2 py-1 text-[10px] hover:border-[var(--gold)] cursor-pointer">
                          +10 QR CSV
                        </button>
                        <button type="button" onClick={() => void toggleBatchStatus(b.id, b.batchCode, b.status)} className="rounded-xs border border-[var(--line)] px-2 py-1 text-[10px] hover:border-[var(--gold)] cursor-pointer">
                          {b.status === "RECALLED" ? "Restore" : "Recall"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mewar-card p-6 lg:col-span-5">
            <h2 className="flex items-center gap-1.5 font-editorial text-2xl text-[var(--wine)]">
              <Plus className="h-4 w-4 text-[var(--gold)]" /> New Batch &amp; QR
            </h2>
            <form onSubmit={createBatch} className="mt-4 space-y-3 text-xs">
              <input required placeholder="Batch code e.g. GULAB-2026-002" value={newBatch.batchCode} onChange={(e) => setNewBatch({ ...newBatch, batchCode: e.target.value.toUpperCase() })} className="field-input !py-2" />
              <input required placeholder="Origin" value={newBatch.originLocation} onChange={(e) => setNewBatch({ ...newBatch, originLocation: e.target.value })} className="field-input !py-2" />
              <div className="grid grid-cols-2 gap-2">
                <input type="date" required value={newBatch.manufacturedAt} onChange={(e) => setNewBatch({ ...newBatch, manufacturedAt: e.target.value })} className="field-input !py-2" />
                <input type="number" required value={newBatch.unitsProduced} onChange={(e) => setNewBatch({ ...newBatch, unitsProduced: Number(e.target.value) })} className="field-input !py-2" />
              </div>
              <textarea rows={2} value={newBatch.qaSummary} onChange={(e) => setNewBatch({ ...newBatch, qaSummary: e.target.value })} className="field-input !py-2" />
              <button type="submit" className="btn-gold w-full">Create Batch &amp; Issue QR Token</button>
            </form>
            {issuedQr && (
              <div className="mt-5 border-t border-[var(--line)] pt-4 text-center">
                <img src={issuedQr.url} alt="Newly issued QR" className="mx-auto h-40 w-40 border border-[var(--line)]" />
                <p className="mt-2 font-mono text-[10px] break-all">{issuedQr.token}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* COUPONS ENGINE */}
      {tab === "coupons" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="mewar-card overflow-x-auto p-6 lg:col-span-7">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Active &amp; Archived Coupons</h2>
            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                <tr>
                  <th className="py-2">Code</th>
                  <th className="py-2">Discount</th>
                  <th className="py-2">Min Order</th>
                  <th className="py-2">Used</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 font-mono font-semibold">{c.code}</td>
                    <td className="py-3">{c.discountType === "PERCENT" ? `${c.value}%` : formatINR(c.value)}</td>
                    <td className="py-3">{formatINR(c.minOrderPaise)}</td>
                    <td className="py-3">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                    <td className="py-3">
                      <button type="button" onClick={() => void toggleCoupon(c.id, c.isActive)} className={`rounded-xs px-2 py-0.5 text-[10px] font-semibold uppercase cursor-pointer ${c.isActive ? "bg-[#e7f0e8] text-[#2f5d38]" : "bg-[var(--bg-cream)] text-[var(--ink-secondary)]"}`}>
                        {c.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={saveCoupon} className="mewar-card h-fit space-y-3 p-6 text-xs lg:col-span-5">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Create Coupon</h2>
            <input required placeholder="CODE (e.g. UDAIPUR15)" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="field-input !py-2" />
            <input required placeholder="Description" value={newCoupon.description} onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })} className="field-input !py-2" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="field-input !py-2">
                <option value="PERCENT">Percent (%)</option>
                <option value="FLAT">Flat (₹)</option>
              </select>
              <input type="number" required value={newCoupon.value} onChange={(e) => setNewCoupon({ ...newCoupon, value: Number(e.target.value) })} placeholder="Value" className="field-input !py-2" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" required value={newCoupon.minOrderRupees} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderRupees: Number(e.target.value) })} placeholder="Min Order ₹" className="field-input !py-2" />
              <input type="number" required value={newCoupon.usageLimit} onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: Number(e.target.value) })} placeholder="Usage Limit" className="field-input !py-2" />
            </div>
            <button type="submit" className="btn-gold w-full">Save Coupon</button>
          </form>
        </div>
      )}

      {/* HOSPITALITY CRM + CSV EXPORT */}
      {tab === "hospitality" && (
        <div className="mewar-card mt-8 overflow-x-auto p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Hospitality Enquiries Pipeline</h2>
            <button
              type="button"
              onClick={() =>
                downloadCsv("hospitality-pipeline.csv", [
                  ["Ref", "Property", "City", "Volume", "Status", "Created"],
                  ...enquiries.map((e) => [e.referenceCode, e.propertyName, e.city, e.estimatedMonthlyLitres, e.status, formatDate(e.createdAt)]),
                ])
              }
              className="btn-outline !py-2"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV (PII-Masked)
            </button>
          </div>
          <table className="mt-4 w-full text-left text-xs">
            <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
              <tr>
                <th className="py-2">Ref</th>
                <th className="py-2">Property</th>
                <th className="py-2">City</th>
                <th className="py-2">Volume</th>
                <th className="py-2">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {enquiries.map((e) => (
                <tr key={e.id}>
                  <td className="py-3 font-mono font-semibold">{e.referenceCode}</td>
                  <td className="py-3">{e.propertyName} ({e.contactName})</td>
                  <td className="py-3">{e.city}</td>
                  <td className="py-3">{e.estimatedMonthlyLitres}</td>
                  <td className="py-3">
                    <select value={e.status} onChange={(ev) => void updateEnquiryStatus(e.id, ev.target.value)} className="rounded-xs border border-[var(--line)] bg-[var(--bg-surface)] px-2 py-1 text-[11px]">
                      {HOSPITALITY_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* REVIEWS MODERATION */}
      {tab === "reviews" && (
        <div className="mewar-card mt-8 p-6">
          <h2 className="font-editorial text-2xl text-[var(--wine)]">Product Reviews Moderation Queue</h2>
          {reviews.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--ink-secondary)]">No reviews submitted yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 border border-[var(--line)] p-4 text-xs">
                  <div className="max-w-xl">
                    <div className="font-semibold">
                      {r.title} ({r.rating}★) · <span className="text-[var(--gold)]">{r.productSlug}</span>
                      {r.verifiedPurchase && <span className="ml-2 rounded-xs bg-[#e7f0e8] px-1.5 py-0.5 text-[9px] text-[#2f5d38]">VERIFIED</span>}
                    </div>
                    <p className="mt-1 text-[var(--ink-secondary)]">{r.quote}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--ink-secondary)]">— {r.authorDisplay} · Status: <strong>{r.status}</strong></p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => void moderateReview(r.id, "APPROVED")} className="btn-gold !py-1.5 !px-3">Approve</button>
                    <button type="button" onClick={() => void moderateReview(r.id, "HIDDEN")} className="btn-outline !py-1.5 !px-3">Hide</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUPPORT TICKETS & WAITLIST */}
      {tab === "support" && support && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="mewar-card p-6">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Support Tickets</h2>
            {support.tickets.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--ink-secondary)]">No tickets yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5 text-xs">
                {support.tickets.map((t) => (
                  <div key={t.id} className="border border-[var(--line)] p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold">{t.referenceCode}</span>
                      <select value={t.status} onChange={(e) => void updateTicketStatus(t.id, e.target.value)} className="rounded border border-[var(--line)] px-1.5 py-0.5 text-[10px]">
                        <option value="OPEN">OPEN</option>
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </div>
                    <div className="mt-1 font-semibold">{t.subject}</div>
                    <div className="text-[10px] text-[var(--ink-secondary)]">{t.email} · {t.source} · {t.priority}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mewar-card p-6">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Release Waitlist</h2>
            {support.waitlist.length === 0 ? (
              <p className="mt-3 text-xs text-[var(--ink-secondary)]">No waitlist entries yet.</p>
            ) : (
              <table className="mt-3 w-full text-left text-xs">
                <tbody className="divide-y divide-[var(--line)]">
                  {support.waitlist.map((w) => (
                    <tr key={w.id}>
                      <td className="py-2 font-mono">{w.productSlug}</td>
                      <td className="py-2">{w.email}</td>
                      <td className="py-2 text-[var(--ink-secondary)]">{w.city ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ASSISTANT KB & ESCALATIONS */}
      {tab === "kb" && kb && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="mewar-card p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Approved Knowledge Documents</h2>
              <div className="mt-4 space-y-3">
                {kb.documents.map((d) => (
                  <div key={d.id} className="border border-[var(--line)] bg-[var(--bg-page)] p-3.5 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span>{d.title}</span>
                      <span className="text-[10px] text-[var(--gold)] uppercase">{d.category} · v{d.version}</span>
                    </div>
                    <p className="mt-1 text-[var(--ink-secondary)]">{d.content}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mewar-card p-6">
              <h2 className="font-editorial text-2xl text-[var(--wine)]">Escalation Queue</h2>
              {kb.escalations.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--ink-secondary)]">No escalated questions yet.</p>
              ) : (
                <ul className="mt-3 space-y-2 text-xs">
                  {kb.escalations.map((e) => (
                    <li key={e.id} className="border-l-2 border-[#b54756] bg-[var(--bg-cream)] p-3">
                      <div className="text-[10px] font-semibold uppercase text-[#9c2b3b]">{e.confidence} · {formatDate(e.createdAt)}</div>
                      <p className="mt-1">{e.content}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mewar-card h-fit p-6 lg:col-span-5">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Publish Approved FAQ</h2>
            <form onSubmit={saveKbDoc} className="mt-4 space-y-3 text-xs">
              <input required placeholder="slug-lowercase-hyphen" value={newDoc.slug} onChange={(e) => setNewDoc({ ...newDoc, slug: e.target.value })} className="field-input !py-2" />
              <input required placeholder="Title" value={newDoc.title} onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })} className="field-input !py-2" />
              <select value={newDoc.category} onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })} className="field-input !py-2">
                {["INGREDIENTS", "SERVING", "STORAGE", "SHELF_LIFE", "SHIPPING", "RETURNS", "STORY", "SAFETY", "HOSPITALITY"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input required placeholder="Source path e.g. /faq" value={newDoc.sourcePath} onChange={(e) => setNewDoc({ ...newDoc, sourcePath: e.target.value })} className="field-input !py-2" />
              <textarea required rows={4} placeholder="Approved factual answer (no health claims)…" value={newDoc.content} onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })} className="field-input !py-2" />
              <button type="submit" className="btn-gold w-full">Save &amp; Approve Document</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
