import "server-only";
import { db } from "@/lib/db";
import type { AuditAction } from "@/lib/generated/prisma/enums";
import type { Prisma } from "@/lib/generated/prisma/client";

type AuditInput = {
  userId: string | null;
  action: AuditAction;
  entity: string;
  entityId?: string | null;
  meta?: Prisma.InputJsonValue;
};

/** Audit yozuvi. Asosiy amalni hech qachon buzmasligi uchun xatolar yutiladi. */
export async function logAudit(input: AuditInput): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        meta: input.meta,
      },
    });
  } catch (err) {
    console.error("[audit] yozib bo'lmadi:", err);
  }
}
