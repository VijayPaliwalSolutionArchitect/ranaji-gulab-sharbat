import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";

const schema = z.object({
  messageId: z.string().min(1),
  feedback: z.enum(["UP", "DOWN"]),
});

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid feedback payload" }, { status: 400 });
  }

  await prisma.chatMessage.updateMany({
    where: { id: parsed.data.messageId, role: "assistant" },
    data: { feedback: parsed.data.feedback },
  });

  return NextResponse.json({ ok: true });
}
