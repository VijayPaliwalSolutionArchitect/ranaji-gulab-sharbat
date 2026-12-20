"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

function ConfirmationInner() {
  const params = useSearchParams();
  const order = params.get("order") ?? "RNJ";
  const status = params.get("status") ?? "paid";
  const paid = status === "paid";

  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      {paid ? (
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#346e40]" strokeWidth={1.4} />
      ) : (
        <XCircle className="mx-auto h-14 w-14 text-[#9c2b3b]" strokeWidth={1.4} />
      )}
      <div className="eyebrow mt-5">{paid ? "Webhook Verified" : "Payment Failed"}</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">
        {paid ? "Thank you for your order." : "Payment did not complete."}
      </h1>
      <p className="mt-4 text-sm leading-7 text-[var(--ink-secondary)]">
        Order reference: <strong className="font-mono text-[var(--ink-primary)]">{order}</strong>.{" "}
        {paid
          ? "Your payment webhook was verified and reserved pilot stock has been committed."
          : "Reserved stock has been automatically released back to pilot inventory."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/account/orders" className="btn-wine">
          View Orders
        </Link>
        <Link href="/trace" className="btn-outline">
          Trace a Bottle
        </Link>
        <Link href="/shop" className="btn-outline">
          Continue Browsing
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading confirmation…</div>}>
      <ConfirmationInner />
    </Suspense>
  );
}
