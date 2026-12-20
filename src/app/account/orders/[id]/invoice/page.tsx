"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";
import { formatDate, formatINR, safeJsonParse } from "@/lib/format";

interface InvoiceOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  grandTotalPaise: number;
  couponCode: string | null;
  gstBusinessName: string | null;
  gstin: string | null;
  giftMessage: string | null;
  batchCodeAssigned: string | null;
  placedAt: string;
  shippingAddressJson: string;
  items: Array<{
    id: string;
    skuSnapshot: string;
    productNameSnapshot: string;
    variantLabelSnapshot: string;
    quantity: number;
    unitPricePaise: number;
    gstRateBps: number;
    taxPaise: number;
    lineTotalPaise: number;
  }>;
}

export default function InvoicePage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<InvoiceOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/account/orders/${id}`)
      .then(async (r) => {
        if (!r.ok) {
          setError("Invoice unavailable or unauthorized.");
          return;
        }
        const d = (await r.json()) as { order: InvoiceOrder };
        setOrder(d.order);
      })
      .catch(() => setError("Could not load invoice."));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center text-sm text-[#9c2b3b]">
        {error}
      </div>
    );
  }
  if (!order) {
    return <div className="mx-auto max-w-3xl px-6 py-20 text-sm">Preparing tax invoice…</div>;
  }

  const addr = safeJsonParse<Record<string, string>>(order.shippingAddressJson, {});

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href={`/account/orders/${order.id}`} className="inline-flex items-center gap-1.5 text-xs text-[var(--wine)] uppercase tracking-wider">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Order
        </Link>
        <button type="button" onClick={() => window.print()} className="btn-wine !py-2">
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>

      <div className="rounded-sm border border-[var(--line)] bg-white p-8 text-[#241916] shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e4d7c6] pb-6">
          <div>
            <div className="font-editorial text-4xl tracking-[0.12em] text-[#541c2a]">RANAJI</div>
            <p className="mt-1 text-[11px] text-[#685952]">
              Chaitri Gulab · Nathdwara, Mewar, Rajasthan
            </p>
            <p className="text-[10px] text-[#8a766c]">
              Draft Pilot Invoice · Legal Entity, GSTIN &amp; FSSAI Nos. Pending Final Launch
            </p>
          </div>
          <div className="text-right text-xs">
            <div className="font-semibold uppercase tracking-wider text-[#b58a4a]">Tax Invoice Summary</div>
            <div className="mt-1 font-mono font-semibold">{order.orderNumber}</div>
            <div>Date: {formatDate(order.placedAt)}</div>
            <div>Payment: {order.paymentStatus}</div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 text-xs sm:grid-cols-2">
          <div>
            <div className="font-semibold uppercase tracking-wider text-[#8a766c]">Bill / Ship To</div>
            <p className="mt-1 font-semibold">{addr.recipientName}</p>
            <p>{addr.line1} {addr.line2 ?? ""}</p>
            <p>{addr.city}, {addr.state} {addr.postalCode}</p>
            <p>{addr.phone}</p>
          </div>
          {(order.gstBusinessName || order.gstin || order.batchCodeAssigned) && (
            <div>
              <div className="font-semibold uppercase tracking-wider text-[#8a766c]">Tax &amp; Batch Info</div>
              {order.gstBusinessName && <p className="mt-1">Business: <strong>{order.gstBusinessName}</strong></p>}
              {order.gstin && <p>GSTIN: <span className="font-mono">{order.gstin}</span></p>}
              {order.batchCodeAssigned && <p>Batch Code: <span className="font-mono">{order.batchCodeAssigned}</span></p>}
            </div>
          )}
        </div>

        <table className="mt-8 w-full text-left text-xs">
          <thead className="border-y border-[#e4d7c6] bg-[#fbf8f2] text-[10px] uppercase tracking-wider text-[#685952]">
            <tr>
              <th className="py-2.5 px-2">Item / SKU</th>
              <th className="py-2.5 px-2 text-right">Qty</th>
              <th className="py-2.5 px-2 text-right">Rate (incl. GST)</th>
              <th className="py-2.5 px-2 text-right">GST %</th>
              <th className="py-2.5 px-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe4d6]">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3 px-2">
                  <div className="font-semibold">{item.productNameSnapshot}</div>
                  <div className="text-[10px] text-[#685952]">{item.variantLabelSnapshot} · {item.skuSnapshot}</div>
                </td>
                <td className="py-3 px-2 text-right">{item.quantity}</td>
                <td className="py-3 px-2 text-right">{formatINR(item.unitPricePaise)}</td>
                <td className="py-3 px-2 text-right">{(item.gstRateBps / 100).toFixed(0)}%</td>
                <td className="py-3 px-2 text-right font-semibold">{formatINR(item.lineTotalPaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto mt-6 w-full max-w-xs space-y-1.5 text-xs">
          <div className="flex justify-between"><dt>Subtotal (incl. GST)</dt><dd>{formatINR(order.subtotalPaise)}</dd></div>
          {order.discountPaise > 0 && (
            <div className="flex justify-between text-[#2f683a]"><dt>Discount ({order.couponCode})</dt><dd>−{formatINR(order.discountPaise)}</dd></div>
          )}
          <div className="flex justify-between text-[#685952]"><dt>Included GST Component</dt><dd>{formatINR(order.taxPaise)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{order.shippingPaise === 0 ? "Free" : formatINR(order.shippingPaise)}</dd></div>
          <div className="flex justify-between border-t border-[#e4d7c6] pt-2 text-sm font-bold"><dt>Grand Total</dt><dd>{formatINR(order.grandTotalPaise)}</dd></div>
        </dl>

        {order.giftMessage && (
          <div className="mt-6 rounded-xs border border-[#e4d7c6] bg-[#fbf8f2] p-3 text-xs italic">
            Gift Card Message: &ldquo;{order.giftMessage}&rdquo;
          </div>
        )}

        <p className="mt-8 border-t border-[#e4d7c6] pt-4 text-[10px] leading-5 text-[#7a695f]">
          Illustrative pilot tax invoice summary. Final HSN/GST classification, CGST/SGST/IGST split,
          and registered seller entity details must be approved by a Chartered Accountant prior to live retail sales.
        </p>
      </div>
    </div>
  );
}
