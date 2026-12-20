import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAuth, toPublicUser } from "@/server/modules/identity";
import { verifySameOrigin } from "@/server/security";

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().min(8).max(20).optional().or(z.literal("")),
  preferredLocale: z.enum(["en", "hi"]).optional(),
  marketingOptIn: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;
  const user = await prisma.user.findUnique({ where: { id: auth.session.sub } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ user: toPublicUser(user) });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const parsed = updateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile fields" }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: auth.session.sub },
    data: {
      ...(parsed.data.name ? { name: parsed.data.name.trim() } : {}),
      ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone.trim() || null } : {}),
      ...(parsed.data.preferredLocale ? { preferredLocale: parsed.data.preferredLocale } : {}),
      ...(parsed.data.marketingOptIn !== undefined
        ? { marketingOptIn: parsed.data.marketingOptIn }
        : {}),
    },
  });

  return NextResponse.json({ user: toPublicUser(user) });
}
