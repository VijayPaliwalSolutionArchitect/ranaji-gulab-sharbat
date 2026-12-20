import { prisma } from "@/server/db";

export interface AuditInput {
  actorUserId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  ipHash?: string | null;
}

export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? null,
        actorEmail: input.actorEmail ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        detailsJson: JSON.stringify(input.details ?? {}),
        ipHash: input.ipHash ?? null,
      },
    });
  } catch (err) {
    // Audit logging should never crash a primary response, but always surface to logs
    console.error("[AUDIT_WRITE_FAILED]", err);
  }
}
