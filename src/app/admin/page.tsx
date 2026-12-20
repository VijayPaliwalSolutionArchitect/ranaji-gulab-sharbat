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
} from "lucide-react";
import QRCode from "qrcode";
import { useApp } from "@/components/AppProviders";
import { formatDate, formatINR } from "@/lib/format";
import { HOSPITALITY_STATUSES, ORDER_TRANSITIONS, OrderStatus } from "@/lib/constants";

type Tab = "overview" | "skus" | "orders" | "batches" | "hospitality" | "kb";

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

interface KbData {
  documents: Array<{ id: string; slug: string; title: string; category: string; content: string; version: number; status: string }>;
  escalations: Array<{ id: string; content: string; confidence: string; createdAt: string }>;
}

export default function AdminDashboardPage() {
  const { user, authLoading, showToast } = useApp();
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [skus, setSkus] = useState<SkuRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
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

  const [newDoc, setNewDoc] = useState({
    slug: "",
    title: "",
    category: "SERVING",
    content: "",
    sourcePath: "/faq",
  });

  const loadAll = useCallback(async () => {
    if (!user || !["ADMIN", "OPERATOR"].includes(user.role)) return;
    const [ov, sk, or, ba, ho, kbRes] = await Promise.all([
      fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/skus").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/orders").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/batches").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/hospitality").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/admin/knowledge").then((r) => (r.ok ? r.json() : null)),
    ]);
    if (ov) setOverview(ov as OverviewData);
    if (sk) setSkus((sk as { skus: SkuRow[] }).skus);
    if (or) setOrders((or as { orders: OrderRow[] }).orders);
    if (ba) setBatches((ba as { batches: BatchRow[] }).batches);
    if (ho) setEnquiries((ho as { enquiries: EnquiryRow[] }).enquiries);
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
      body: JSON.stringify({ orderId, status, note: `Updated via Admin Console` }),
    });
    const d = (await res.json()) as { error?: string };
    if (res.ok) {
      showToast(`Order moved to ${status}`);
      void loadAll();
    } else {
      showToast(d.error ?? "Invalid transition");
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

  async function toggleBatchStatus(batchId: string, status: string) {
    const res = await fetch("/api/admin/batches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId, status }),
    });
    if (res.ok) {
      showToast(`Batch set to ${status}`);
      void loadAll();
    }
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
    { id: "skus", label: "Inventory & Caps", icon: Boxes },
    { id: "orders", label: "Orders", icon: Package },
    { id: "batches", label: "Batches & QR", icon: QrCode },
    { id: "hospitality", label: "Hospitality CRM", icon: Hotel },
    { id: "kb", label: "Assistant KB", icon: Sparkles },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <div className="eyebrow">Operations Console · {user.role}</div>
          <h1 className="font-editorial mt-1 text-5xl text-[var(--wine)]">RANAJI Admin</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-[10px] font-semibold tracking-wider uppercase cursor-pointer ${
                tab === t.id
                  ? "border-[#541c2a] bg-[#541c2a] text-white"
                  : "border-[var(--line)] hover:border-[var(--gold)]"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </div>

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

          <div className="mewar-card p-6">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Recent Audit Events</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  <tr>
                    <th className="py-2">Action</th>
                    <th className="py-2">Entity</th>
                    <th className="py-2">Actor</th>
                    <th className="py-2">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {overview.recentAudit.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 font-mono font-semibold">{a.action}</td>
                      <td className="py-2.5">{a.entityType}</td>
                      <td className="py-2.5 text-[var(--ink-secondary)]">{a.actorEmail ?? "system"}</td>
                      <td className="py-2.5 text-[var(--ink-secondary)]">{formatDate(a.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
                      <button
                        type="button"
                        onClick={() => void updateSkuStock(s.id, (s.inventory?.available ?? 0) + 10)}
                        className="rounded-xs border border-[var(--line)] px-2 py-0.5 text-[10px] hover:border-[var(--gold)] cursor-pointer"
                      >
                        +10
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateSkuStock(s.id, Math.max(0, (s.inventory?.available ?? 0) - 5))}
                        className="rounded-xs border border-[var(--line)] px-2 py-0.5 text-[10px] hover:border-[var(--gold)] cursor-pointer"
                      >
                        −5
                      </button>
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
          <h2 className="font-editorial text-2xl text-[var(--wine)]">Orders &amp; Fulfilment</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--ink-secondary)]">No orders yet. Place a pilot test order via /shop → /checkout.</p>
          ) : (
            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                <tr>
                  <th className="py-2">Order</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Total</th>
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
                      <td className="py-3"><span className="rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] uppercase">{o.status}</span></td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {nextStates.map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => void transitionOrder(o.id, st)}
                              className="rounded-xs border border-[var(--line)] px-2 py-1 text-[10px] hover:border-[var(--gold)] cursor-pointer"
                            >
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

      {/* BATCHES & QR */}
      {tab === "batches" && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="mewar-card overflow-x-auto p-6 lg:col-span-7">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">Batches &amp; Trace Tokens</h2>
            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-b border-[var(--line)] text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                <tr>
                  <th className="py-2">Batch</th>
                  <th className="py-2">Product</th>
                  <th className="py-2">Scans</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 font-mono font-semibold">{b.batchCode}</td>
                    <td className="py-3">{b.product.name}</td>
                    <td className="py-3">{b.traceTokens.reduce((s, t) => s + t.scanCount, 0)}</td>
                    <td className="py-3"><span className="rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] uppercase">{b.status}</span></td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() =>
                          void toggleBatchStatus(b.id, b.status === "RECALLED" ? "RELEASED" : "RECALLED")
                        }
                        className="rounded-xs border border-[var(--line)] px-2 py-1 text-[10px] hover:border-[var(--gold)] cursor-pointer"
                      >
                        {b.status === "RECALLED" ? "Restore" : "Recall"}
                      </button>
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
                <input type="number" required value={newBatch.unitsProduced} onChange={(e) => setNewBatch({ ...newBatch, unitsProduced: Number(e.target.value) })} className="field-input !py-2" placeholder="Units" />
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

      {/* HOSPITALITY CRM */}
      {tab === "hospitality" && (
        <div className="mewar-card mt-8 overflow-x-auto p-6">
          <h2 className="font-editorial text-2xl text-[var(--wine)]">Hospitality Enquiries Pipeline</h2>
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
                    <select
                      value={e.status}
                      onChange={(ev) => void updateEnquiryStatus(e.id, ev.target.value)}
                      className="rounded-xs border border-[var(--line)] bg-[var(--bg-surface)] px-2 py-1 text-[11px]"
                    >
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
