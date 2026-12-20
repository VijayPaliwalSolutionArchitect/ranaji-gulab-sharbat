import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth } from "@/server/modules/identity";
import { recordAudit } from "@/server/audit";
import { verifySameOrigin } from "@/server/security";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const [documents, escalations] = await Promise.all([
    prisma.knowledgeDocument.findMany({ orderBy: [{ category: "asc" }, { title: "asc" }] }),
    prisma.chatMessage.findMany({
      where: { escalated: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);
  return NextResponse.json({ documents, escalations });
}

const createSchema = z.object({
  slug: z.string().min(3).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().min(3).max(120),
  category: z.enum([
    "INGREDIENTS",
    "SERVING",
    "STORAGE",
    "SHELF_LIFE",
    "SHIPPING",
    "RETURNS",
    "STORY",
    "SAFETY",
    "HOSPITALITY",
  ]),
  content: z.string().min(10).max(2000),
  sourcePath: z.string().min(1).max(120),
  status: z.enum(["DRAFT", "APPROVED", "ARCHIVED"]).optional(),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth(["ADMIN", "OPERATOR"]);
  if (!auth.ok) return auth.response;

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid knowledge document fields" }, { status: 400 });
  }

  const doc = await prisma.knowledgeDocument.upsert({
    where: { slug: parsed.data.slug },
    update: {
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      content: parsed.data.content.trim(),
      sourcePath: parsed.data.sourcePath.trim(),
      status: parsed.data.status ?? "APPROVED",
      version: { increment: 1 },
      reviewedBy: auth.session.email,
      reviewedAt: new Date(),
    },
    create: {
      slug: parsed.data.slug,
      title: parsed.data.title.trim(),
      category: parsed.data.category,
      content: parsed.data.content.trim(),
      sourcePath: parsed.data.sourcePath.trim(),
      status: parsed.data.status ?? "APPROVED",
      reviewedBy: auth.session.email,
      reviewedAt: new Date(),
    },
  });

  await recordAudit({
    actorUserId: auth.session.sub,
    actorEmail: auth.session.email,
    action: "KB_DOCUMENT_SAVED",
    entityType: "KnowledgeDocument",
    entityId: doc.id,
    details: { slug: doc.slug, status: doc.status, version: doc.version },
  });

  return NextResponse.json({ document: doc }, { status: 201 });
}
