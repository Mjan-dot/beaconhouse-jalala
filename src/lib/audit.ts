// src/lib/audit.ts — Audit logging
import { execute, generateId } from './db'

export async function auditLog(params: {
  userId?: string
  action: string
  entity: string
  entityId?: string
  oldValues?: unknown
  newValues?: unknown
  ipAddress?: string
  userAgent?: string
}) {
  try {
    execute(
      `INSERT INTO audit_logs (id, user_id, action, entity, entity_id, old_values, new_values, ip_address, user_agent, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        generateId(),
        params.userId || null,
        params.action,
        params.entity,
        params.entityId || null,
        params.oldValues ? JSON.stringify(params.oldValues) : null,
        params.newValues ? JSON.stringify(params.newValues) : null,
        params.ipAddress || null,
        params.userAgent || null,
        new Date().toISOString(),
      ]
    )
  } catch (e) {
    // Audit failures should not break the main flow
    console.error('Audit log error:', e)
  }
}
