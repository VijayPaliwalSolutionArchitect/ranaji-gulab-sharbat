import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { getSessionUser, toPublicUser } from "@/server/modules/identity";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user || user.status !== "ACTIVE") {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  return NextResponse.json({ user: toPublicUser(user) });
}
