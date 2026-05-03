import { prisma } from './prisma';

export async function recordAudit(action: string, campaignId?: string, details?: Record<string, unknown>) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        campaignId,
        userId: 'system_user',
        details: details ? JSON.stringify(details) : null,
      }
    });
  } catch (e) {
    console.error("Audit Logging Failed", e);
  }
}
