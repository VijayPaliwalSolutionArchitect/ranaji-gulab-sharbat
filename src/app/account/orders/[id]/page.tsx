"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatDate, formatINR, safeJsonParse } from "@/lib/format";

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  grandTotalPaise: number;
  placedAt: string;
  shippingAddressJson: string;
  items: Array<{
    id: string;
    productNameSnapshot: string;
    variantLabelSnapshot: string;
    quantity: number;
    unitPricePaise: number;
    lineTotalPaise: number;
  }>;
  statusEvents: Array<{
    id: string;
    toStatus: string;
    note: string | null;
    createdAt: string;
  }>;
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/account/orders/${id}`)
      .then(async (r) => {
        if (!r.ok) {
          setError("Order not found or access denied.");
          return;
        }
        const d = (await r.json()) as { order: OrderDetail };
        setOrder(d.order);
      })
      .catch(() => setError("Could not load order."));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <p className="text-sm text-[#9c2b3b]">{error}</p>
        <Link href="/account" className="btn-outline mt-5">Back to Account</Link>
      </div>
    );
  }

  if (!order) {
    return <div className="mx-auto max-w-3xl px-6 py-20 text-sm">Loading order details…</div>;
  }

  const addr = safeJsonParse<Record<string, string>>(order.shippingAddressJson, {});

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <Link href="/account" className="inline-flex items-center gap-1.5 text-xs text-[var(--gold)] uppercase tracking-wider">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Account
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-4xl text-[var(--wine)]">Order {order.orderNumber}</h1>
          <p className="text-xs text-[var(--ink-secondary)]">Placed {formatDate(order.placedAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/account/orders/${order.id}/invoice`}
            className="btn-outline !py-2"
          >
            Tax Invoice PDF
          </Link>
          <span className="rounded-xs bg-[#541c2a] px-3 py-1.5 text-xs font-semibold tracking-wider text-white uppercase">
            {order.status}
          </span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="mewar-card p-6">
          <h2 className="eyebrow">Items</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>{item.quantity}× {item.productNameSnapshot} ({item.variantLabelSnapshot})</span>
                <span className="font-medium">{formatINR(item.lineTotalPaise)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t border-[var(--line)] pt-3 text-xs">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(order.subtotalPaise)}</dd></div>
            {order.discountPaise > 0 && <div className="flex justify-between text-[#2f683a]"><dt>Discount</dt><dd>−{formatINR(order.discountPaise)}</dd></div>}
            <div className="flex justify-between"><dt>Included GST</dt><dd>{formatINR(order.taxPaise)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{formatINR(order.shippingPaise)}</dd></div>
            <div className="flex justify-between pt-2 text-sm font-semibold"><dt>Grand Total</dt><dd>{formatINR(order.grandTotalPaise)}</dd></div>
          </dl>
        </div>

        <div className="space-y-6">
          <div className="mewar-card p-6 text-xs">
            <h2 className="eyebrow">Shipping Address</h2>
            <p className="mt-2 font-semibold">{addr.recipientName}</p>
            <p className="text-[var(--ink-secondary)]">{addr.line1} {addr.line2 ?? ""}</p>
            <p className="text-[var(--ink-secondary)]">{addr.city}, {addr.state} {addr.postalCode}</p>
            <p className="text-[var(--ink-secondary)]">{addr.phone}</p>
          </div>
          <div className="mewar-card p-6 text-xs">
            <h2 className="eyebrow">Status Timeline</h2>
            <ol className="mt-3 space-y-2.5">
              {order.statusEvents.map((ev) => (
                <li key={ev.id} className="border-l-2 border-[var(--gold)] pl-3">
                  <div className="font-semibold">{ev.toStatus}</div>
                  {ev.note && <div className="text-[var(--ink-secondary)]">{ev.note}</div>}
                  <div className="text-[10px] text-[var(--ink-secondary)]">{formatDate(ev.createdAt)}</div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
