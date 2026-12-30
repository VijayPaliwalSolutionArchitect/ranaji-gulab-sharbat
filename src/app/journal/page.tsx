import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { prisma } from "@/server/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Journal" };

export default async function JournalPage() {
  const posts = await prisma.journalPost.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <>
      <PageHero
        tier="major"
        eyebrow="Notes from Nathdwara"
        title="Journal"
        subtitle="Honest dispatches on small-batch craft, traceability and building a regional Mewar brand."
      />

      <section className="sym-container-internal">
        <div className="space-y-6">
          {posts.map((post) => (
            <Link key={post.slug} href={`/journal/${post.slug}`} className="mewar-card block p-8">
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-[var(--gold)] uppercase">
                <span>{post.category}</span>
                <span className="text-[var(--ink-secondary)]">
                  {formatDate(post.publishedAt)} · {post.readMinutes} min read
                </span>
              </div>
              <h2 className="font-editorial mt-3 text-3xl text-[var(--wine)]">{post.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)]">{post.excerpt}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[var(--wine)] uppercase">
                Read article <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
