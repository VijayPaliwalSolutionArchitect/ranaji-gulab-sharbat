import React from "react";
import Link from "next/link";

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
      <div className="bg-[#7a1836] py-14 text-[#f8eee3]">
        <div className="mx-auto max-w-4xl px-6">
          <div className="eyebrow text-[#d9b574]">{eyebrow}</div>
          <h1 className="font-editorial mt-2 text-5xl">{title}</h1>
          <p className="mt-3 text-sm text-[#d9c4b4]">{summary}</p>
        </div>
      </div>
      <div className="mx-auto max-w-4xl space-y-8 px-6 py-16">
        {sections.map((s) => (
          <section key={s.heading} className="border-b border-[var(--line)] pb-6">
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
