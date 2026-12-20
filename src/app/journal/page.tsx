import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
      <div className="bg-[#2b0f18] py-16 text-[#f8eee3]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="eyebrow text-[#d9b574]">Notes from Nathdwara</div>
          <h1 className="font-editorial mt-2 text-[clamp(2.8rem,5vw,4.5rem)] leading-none">
            Journal
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d9c4b4]">
            Honest dispatches on small-batch craft, traceability and building a regional Mewar brand.
          </p>
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-6 py-16 lg:px-8">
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
