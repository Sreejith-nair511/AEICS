import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { getEntityAuditLogs } from '@/lib/audit/logger'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ borrowerId: string }> }
) {
  try {
    const user = await requireAuth()
    const { borrowerId } = await params
    
    // Get audit logs for this borrower
    const logs = await getEntityAuditLogs('borrower', borrowerId, user.organizationId)
    
    return NextResponse.json(logs)
  } catch (error: any) {
    console.error('Audit logs error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : 500 }
    )
  }
}
