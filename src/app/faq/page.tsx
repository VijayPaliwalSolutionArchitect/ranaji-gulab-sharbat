import React from "react";
import Link from "next/link";
import { prisma } from "@/server/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Frequently Asked Questions" };

export default async function FaqPage() {
  const docs = await prisma.knowledgeDocument.findMany({
    where: { status: "APPROVED" },
    orderBy: [{ category: "asc" }, { title: "asc" }],
  });

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: docs.map((d) => ({
      "@type": "Question",
      name: d.title,
      acceptedAnswer: { "@type": "Answer", text: d.content },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="bg-[#7a1836] py-14 text-[#f8eee3]">
        <div className="mx-auto max-w-4xl px-6">
          <div className="eyebrow text-[#d9b574]">Approved Knowledge Base</div>
          <h1 className="font-editorial mt-2 text-5xl">Frequently Asked Questions</h1>
          <p className="mt-3 text-sm text-[#d9c4b4]">
            These exact approved records also power the RANAJI Product Assistant.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-4xl space-y-4 px-6 py-16">
        {docs.map((doc) => (
          <details key={doc.id} className="mewar-card group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-editorial text-2xl text-[var(--wine)]">
              <span>{doc.title}</span>
              <span className="text-[10px] font-sans font-semibold tracking-widest text-[var(--gold)] uppercase">
                {doc.category}
              </span>
            </summary>
            <p className="mt-3 border-t border-[var(--line)] pt-3 text-sm leading-7 text-[var(--ink-secondary)]">
              {doc.content}
            </p>
            <div className="mt-2 text-[11px] text-[var(--ink-secondary)]">
              Related: <Link href={doc.sourcePath} className="underline">{doc.sourcePath}</Link> · v{doc.version}
            </div>
          </details>
        ))}
      </section>
    </>
  );
}
