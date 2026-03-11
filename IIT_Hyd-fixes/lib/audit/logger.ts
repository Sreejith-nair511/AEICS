import { supabaseAdmin } from '@/lib/supabase/server'

export type AuditAction =
  | 'user_created'
  | 'user_updated'
  | 'borrower_created'
  | 'borrower_updated'
  | 'borrower_deleted'
  | 'underwriting_run'
  | 'loan_approved'
  | 'loan_rejected'
  | 'stress_test_run'
  | 'cam_generated'
  | 'model_params_changed'
  | 'settings_updated'

export type EntityType = 'user' | 'borrower' | 'risk_output' | 'stress_scenario' | 'cam_report' | 'settings'

export interface AuditLogEntry {
  userId: string
  organizationId: string
  actionType: AuditAction
  entityType?: EntityType
  entityId?: string
  details?: Record<string, any>
}

/**
 * Create an audit log entry
 */
export async function createAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    const { error } = await supabaseAdmin
      .from('audit_logs')
      .insert({
        user_id: entry.userId,
        organization_id: entry.organizationId,
        action_type: entry.actionType,
        entity_type: entry.entityType,
        entity_id: entry.entityId,
        details: entry.details,
        timestamp: new Date().toISOString()
      })

    if (error) {
      console.error('Failed to create audit log:', error)
      // Don't throw - audit logging should not break the main flow
    }
  } catch (error) {
    console.error('Audit logging error:', error)
  }
}

/**
 * Get audit logs for a specific entity
 */
export async function getEntityAuditLogs(
  entityType: EntityType,
  entityId: string,
  organizationId: string,
  limit: number = 50
) {
  const { data, error } = await supabaseAdmin
    .from('audit_logs')
    .select('*, users(first_name, last_name, email)')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .eq('organization_id', organizationId)
    .order('timestamp', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Failed to fetch audit logs:', error)
    return []
  }

  return data
}

/**
 * Get audit logs for an organization
 */
export async function getOrganizationAuditLogs(
  organizationId: string,
  limit: number = 100
) {
  const { data, error } = await supabaseAdmin
    .from('audit_logs')
    .select('*, users(first_name, last_name, email)')
    .eq('organization_id', organizationId)
    .order('timestamp', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Failed to fetch audit logs:', error)
    return []
  }

  return data
}

/**
 * Get audit logs for a user
 */
export async function getUserAuditLogs(
  userId: string,
  organizationId: string,
  limit: number = 50
) {
  const { data, error } = await supabaseAdmin
    .from('audit_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('organization_id', organizationId)
    .order('timestamp', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Failed to fetch audit logs:', error)
    return []
  }

  return data
}
