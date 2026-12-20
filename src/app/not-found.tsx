import React from "react";
import Link from "next/link";
import { Flower2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <Flower2 className="h-10 w-10 text-[var(--gold)]" strokeWidth={1.3} />
      <div className="eyebrow mt-4">404 · Page Not Found</div>
      <h1 className="font-editorial mt-2 text-5xl text-[var(--wine)]">
        This path drifted off the Mewar trail.
      </h1>
      <p className="mt-3 text-sm text-[var(--ink-secondary)]">
        The page you requested may have moved or is not part of the pilot release yet.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-gold">Return Home</Link>
        <Link href="/shop" className="btn-outline">Explore Shop</Link>
      </div>
    </div>
  );
}
