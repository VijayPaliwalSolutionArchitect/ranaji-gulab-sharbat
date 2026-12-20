"use client";

import React from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <div className="eyebrow">Something went wrong</div>
      <h1 className="font-editorial mt-2 text-4xl text-[var(--wine)]">
        We paused to protect your session.
      </h1>
      <p className="mt-3 text-xs text-[var(--ink-secondary)]">
        {error.message || "An unexpected error occurred while rendering this view."}
      </p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={reset} className="btn-wine">
          Try Again
        </button>
        <Link href="/" className="btn-outline">
          Go Home
        </Link>
      </div>
    </div>
  );
}
