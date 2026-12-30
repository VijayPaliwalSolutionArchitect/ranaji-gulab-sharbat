import React from "react";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export function LegalPageLayout({
  eyebrow,
  title,
  summary,
  sections,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}) {
  return (
    <>
      <PageHero tier="internal" eyebrow={eyebrow} title={title} subtitle={summary} />
      <div className="sym-container-internal space-y-6">
        {sections.map((s) => (
          <section key={s.heading} className="mewar-card p-6 sm:p-7">
            <h2 className="font-editorial text-2xl text-[var(--wine)]">{s.heading}</h2>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-secondary)]">{s.body}</p>
          </section>
        ))}
        <p className="text-xs text-[var(--ink-secondary)]">
          Draft pilot disclosure — legal review and final entity details required prior to live
          commercial launch. Questions? Visit <Link href="/contact" className="underline">Contact</Link>.
        </p>
      </div>
    </>
  );
}
