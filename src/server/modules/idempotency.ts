import { prisma } from "@/server/db";

/**
 * Check/save idempotency key snapshot (OPR-11).
 */
export async function getIdempotentResponse(key: string | null) {
  if (!key) return null;
  const rec = await prisma.idempotencyRecord.findUnique({ where: { key } });
  if (!rec || rec.expiresAt.getTime() < Date.now()) return null;
  return { statusCode: rec.statusCode, body: JSON.parse(rec.responseJson) as unknown };
}

export async function saveIdempotentResponse(params: {
  key: string | null;
  method: string;
  path: string;
  statusCode: number;
  body: unknown;
}) {
  if (!params.key) return;
  await prisma.idempotencyRecord.upsert({
    where: { key: params.key },
    update: {
      statusCode: params.statusCode,
      responseJson: JSON.stringify(params.body),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    create: {
      key: params.key,
      method: params.method,
      path: params.path,
      statusCode: params.statusCode,
      responseJson: JSON.stringify(params.body),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
}

/**
 * Transactional EventOutbox emitter (OPR-10).
 */
export async function emitOutboxEvent(eventType: string, payload: Record<string, unknown>) {
  return prisma.eventOutbox.create({
    data: {
      eventType,
      payloadJson: JSON.stringify(payload),
      status: "PENDING",
    },
  });
}
