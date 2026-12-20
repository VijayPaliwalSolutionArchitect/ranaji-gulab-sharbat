import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/server/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.journalPost.findUnique({ where: { slug } });
  if (!post || post.status !== "PUBLISHED") notFound();

  return (
    <article>
      <div className="bg-[#7a1836] py-14 text-[#f8eee3]">
        <div className="mx-auto max-w-3xl px-6">
          <Link href="/journal" className="inline-flex items-center gap-1.5 text-[11px] tracking-widest text-[#d9b574] uppercase hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Journal
          </Link>
          <div className="eyebrow mt-5 text-[#d9b574]">
            {post.category} · {formatDate(post.publishedAt)}
          </div>
          <h1 className="font-editorial mt-2 text-4xl leading-tight sm:text-5xl">{post.title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-5 px-6 py-16 text-sm leading-8 text-[var(--ink-secondary)]">
        {post.body.split("\n\n").map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>
    </article>
  );
}
