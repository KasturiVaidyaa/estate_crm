import { AuditLog } from '../models/AuditLog';

interface AuditLogInput {
  organizationId: string;
  userId?: string;
  userEmail?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export const recordAuditLog = async (input: AuditLogInput): Promise<void> => {
  try {
    await AuditLog.create({
      organizationId: input.organizationId,
      userId: input.userId,
      userEmail: input.userEmail,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId,
      details: input.details,
      ipAddress: input.ipAddress,
    });
  } catch (err) {
    console.error('Failed to record audit log:', err);
  }
};
