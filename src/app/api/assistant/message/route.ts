import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { answerAssistantMessage } from "@/server/modules/assistant";
import { getSessionUser } from "@/server/modules/identity";
import { checkRateLimit } from "@/server/rate-limit";
import {
  generateOpaqueToken,
  getClientIpHash,
  sanitizeText,
} from "@/server/security";
import { COOKIE_CHAT_SESSION } from "@/lib/constants";

const schema = z.object({
  message: z.string().min(2).max(500),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`assistant:${getClientIpHash(req)}`, 30, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Please wait a moment before sending another question." },
      { status: 429 }
    );
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a question (2–500 characters)." }, { status: 400 });
  }

  const cleanQuestion = sanitizeText(parsed.data.message, 500);
  const user = await getSessionUser();

  let sessionKey = req.cookies.get(COOKIE_CHAT_SESSION)?.value;
  let isNewSession = false;
  if (!sessionKey) {
    sessionKey = `chat_${generateOpaqueToken(12)}`;
    isNewSession = true;
  }

  const chatSession = await prisma.chatSession.upsert({
    where: { sessionKey },
    update: { ...(user ? { userId: user.sub } : {}) },
    create: { sessionKey, userId: user?.sub ?? null, consented: true },
  });

  await prisma.chatMessage.create({
    data: {
      sessionId: chatSession.id,
      role: "user",
      content: cleanQuestion,
    },
  });

  const reply = await answerAssistantMessage({
    question: cleanQuestion,
    userId: user?.sub ?? null,
  });

  const savedAssistant = await prisma.chatMessage.create({
    data: {
      sessionId: chatSession.id,
      role: "assistant",
      content: reply.answer,
      citationsJson: JSON.stringify(reply.citations),
      escalated: reply.escalated,
      confidence: reply.confidence,
    },
  });

  const res = NextResponse.json({ ...reply, messageId: savedAssistant.id });
  if (isNewSession) {
    res.cookies.set(COOKIE_CHAT_SESSION, sessionKey, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
  }
  return res;
}
