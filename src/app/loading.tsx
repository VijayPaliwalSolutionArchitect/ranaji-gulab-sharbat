import React from "react";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-6 py-20">
      <div className="h-3 w-28 rounded bg-[var(--bg-cream)]" />
      <div className="mt-4 h-12 w-72 rounded bg-[var(--bg-cream)]" />
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 rounded bg-[var(--bg-cream)]" />
        ))}
      </div>
    </div>
  );
}
