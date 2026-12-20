"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Package, Shield, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { formatDate, formatINR } from "@/lib/format";

interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  grandTotalPaise: number;
  placedAt: string;
  items: Array<{ productNameSnapshot: string; quantity: number }>;
}

interface AddressRecord {
  id: string;
  recipientName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, refreshUser, showToast } = useApp();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [sessions, setSessions] = useState<Array<{ id: string; deviceLabel: string | null; createdAt: string; expiresAt: string }>>([]);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addr, setAddr] = useState({
    recipientName: "",
    phone: "",
    line1: "",
    city: "Udaipur",
    state: "Rajasthan",
    postalCode: "313001",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/account/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders: OrderSummary[] }) => setOrders(d.orders));
    fetch("/api/account/addresses")
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((d: { addresses: AddressRecord[] }) => setAddresses(d.addresses));
    fetch("/api/account/sessions")
      .then((r) => (r.ok ? r.json() : { sessions: [] }))
      .then((d: { sessions: typeof sessions }) => setSessions(d.sessions ?? []));
  }, [user]);

  async function revokeSession(id: string) {
    const res = await fetch(`/api/account/sessions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast("Device session revoked.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    showToast("Signed out safely.");
    router.push("/");
  }

  async function logoutAll() {
    const res = await fetch("/api/account/logout-all", { method: "POST" });
    if (res.ok) {
      await refreshUser();
      showToast("All sessions revoked.");
      router.push("/login");
    }
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addr),
    });
    if (res.ok) {
      const data = (await res.json()) as { address: AddressRecord };
      setAddresses((prev) => [data.address, ...prev]);
      setShowAddrForm(false);
      showToast("Address saved.");
    }
  }

  async function removeAddress(id: string) {
    const res = await fetch(`/api/account/addresses/${id}`, { method: "DELETE" });
    if (res.ok) setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  if (authLoading || !user) {
    return <div className="mx-auto max-w-4xl px-6 py-24 text-sm">Loading account…</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <div className="eyebrow">RANAJI Account · {user.role}</div>
          <h1 className="font-editorial mt-1 text-5xl text-[var(--wine)]">
            Namaste, {user.name}.
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/account/loyalty" className="btn-outline !py-2">Mewar Circle</Link>
          <Link href="/account/subscriptions" className="btn-outline !py-2">Subscriptions</Link>
          <Link href="/privacy/dashboard" className="btn-outline !py-2">Privacy / DSAR</Link>
          {["ADMIN", "OPERATOR"].includes(user.role) && (
            <Link href="/admin" className="btn-gold">
              Admin Console
            </Link>
          )}
          <button type="button" onClick={() => void logoutAll()} className="btn-outline">
            <Shield className="h-3.5 w-3.5" /> Logout All Sessions
          </button>
          <button type="button" onClick={() => void logout()} className="btn-wine">
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Orders */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-editorial text-3xl text-[var(--wine)]">
              <Package className="h-5 w-5 text-[var(--gold)]" /> Your Orders
            </h2>
            <Link href="/shop" className="text-xs font-semibold text-[var(--wine)] underline">
              Shop more
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="mewar-card mt-4 p-8 text-center text-xs text-[var(--ink-secondary)]">
              No orders yet under this account.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.map((o) => (
                <Link
                  key={o.id}
                  href={`/account/orders/${o.id}`}
                  className="mewar-card flex items-center justify-between gap-4 p-5"
                >
                  <div>
                    <div className="font-mono text-sm font-semibold">{o.orderNumber}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                      {formatDate(o.placedAt)} · {o.items.map((i) => `${i.quantity}× ${i.productNameSnapshot}`).join(", ")}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{formatINR(o.grandTotalPaise)}</div>
                    <span className="inline-block rounded-xs bg-[var(--bg-cream)] px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                      {o.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Addresses */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-editorial text-3xl text-[var(--wine)]">
              <MapPin className="h-5 w-5 text-[var(--gold)]" /> Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddrForm((s) => !s)}
              className="btn-outline !py-1.5 !px-3"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={addAddress} className="mewar-card mt-4 space-y-3 p-5">
              <input required placeholder="Recipient name" value={addr.recipientName} onChange={(e) => setAddr({ ...addr, recipientName: e.target.value })} className="field-input !py-2 text-xs" />
              <input required placeholder="Phone" value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} className="field-input !py-2 text-xs" />
              <input required placeholder="Address line 1" value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} className="field-input !py-2 text-xs" />
              <div className="grid grid-cols-3 gap-2">
                <input required placeholder="City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} className="field-input !py-2 text-xs" />
                <input required placeholder="State" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} className="field-input !py-2 text-xs" />
                <input required placeholder="PIN" value={addr.postalCode} onChange={(e) => setAddr({ ...addr, postalCode: e.target.value })} className="field-input !py-2 text-xs" />
              </div>
              <button type="submit" className="btn-wine w-full !py-2.5">Save Address</button>
            </form>
          )}

          <div className="mt-4 space-y-3">
            {addresses.length === 0 ? (
              <div className="mewar-card p-6 text-center text-xs text-[var(--ink-secondary)]">
                No saved addresses yet.
              </div>
            ) : (
              addresses.map((a) => (
                <div key={a.id} className="mewar-card flex items-start justify-between p-4 text-xs">
                  <div>
                    <div className="font-semibold">{a.recipientName}</div>
                    <div className="text-[var(--ink-secondary)]">
                      {a.line1}, {a.city}, {a.state} {a.postalCode}
                    </div>
                    <div className="text-[var(--ink-secondary)]">{a.phone}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeAddress(a.id)}
                    className="text-[var(--ink-secondary)] hover:text-[#9c2b3b] cursor-pointer"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Active Device Sessions Manager */}
      <div className="mewar-card mt-10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-editorial text-2xl text-[var(--wine)]">
              <Shield className="h-5 w-5 text-[var(--gold)]" /> Active Device Sessions
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Rotating HttpOnly refresh tokens stored hashed. Revoke any unrecognised device immediately.
            </p>
          </div>
        </div>
        <div className="mt-4 divide-y divide-[var(--line)] text-xs">
          {sessions.length === 0 ? (
            <p className="py-3 text-[var(--ink-secondary)]">Only your current session is active.</p>
          ) : (
            sessions.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-medium">{s.deviceLabel || "Web Browser"}</div>
                  <div className="text-[10px] text-[var(--ink-secondary)]">
                    Issued {formatDate(s.createdAt)} · Expires {formatDate(s.expiresAt)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void revokeSession(s.id)}
                  className="btn-outline !py-1 !px-3 !text-[10px]"
                >
                  Revoke
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
