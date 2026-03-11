import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { requirePermission } from '@/lib/auth/permissions'
import { supabaseAdmin } from '@/lib/supabase/server'
import { runFullAssessment } from '@/services/risk-engine'
import { validateRiskMetrics, logValidationErrors } from '@/lib/validation/metrics'
import { createAuditLog } from '@/lib/audit/logger'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ borrowerId: string }> }
) {
  try {
    // Require authentication and permission
    const user = await requireAuth()
    requirePermission(user.role, 'canRunUnderwriting')
    
    const { borrowerId } = await params
    
    // Get borrower - ensure it belongs to user's organization
    const { data: borrower, error: borrowerError } = await supabaseAdmin
      .from('borrowers')
      .select('*')
      .eq('id', borrowerId)
      .eq('organization_id', user.organizationId)
      .single()
    
    if (borrowerError || !borrower) {
      return NextResponse.json({ error: 'Borrower not found' }, { status: 404 })
    }
    
    // Get latest financials
    const { data: financials, error: financialsError } = await supabaseAdmin
      .from('financial_metrics')
      .select('*')
      .eq('borrower_id', borrowerId)
      .order('fiscal_year', { ascending: false })
      .limit(1)
      .single()
    
    if (financialsError || !financials) {
      return NextResponse.json({ error: 'No financial data available' }, { status: 400 })
    }
    
    // Get current exposure from latest risk output or default
    const { data: latestRisk } = await supabaseAdmin
      .from('risk_outputs')
      .select('ead')
      .eq('borrower_id', borrowerId)
      .order('timestamp', { ascending: false })
      .limit(1)
      .single()
    
    const currentExposure = latestRisk?.ead || financials.revenue * 0.1
    
    // Run risk assessment
    const assessment = runFullAssessment({
      borrowerId,
      revenue: financials.revenue,
      ebitda: financials.ebitda,
      totalDebt: financials.total_debt,
      equity: financials.equity,
      cashFlow: financials.cash_flow || financials.ebitda * 0.7,
      interestExpense: financials.interest_expense || financials.total_debt * 0.08,
      industry: borrower.industry,
      currentExposure
    })
    
    // Validate risk metrics
    const validationResult = validateRiskMetrics({
      pd: assessment.pd,
      lgd: assessment.lgd,
      ead: assessment.ead,
      expectedLoss: assessment.expected_loss,
      dscr: financials.dscr
    })
    
    // Log validation errors/warnings
    logValidationErrors(`Underwriting ${borrowerId}`, validationResult)
    
    // If validation fails, return error
    if (!validationResult.valid) {
      return NextResponse.json({
        error: 'Risk metric validation failed',
        details: validationResult.errors
      }, { status: 400 })
    }
    
    // Save risk output
    const { data: riskOutput, error: riskError } = await supabaseAdmin
      .from('risk_outputs')
      .insert(assessment)
      .select()
      .single()
    
    if (riskError) {
      console.error('Error saving risk output:', riskError)
      return NextResponse.json({ error: 'Failed to save risk assessment' }, { status: 500 })
    }
    
    // Create audit log
    await createAuditLog({
      userId: user.clerkUserId,
      organizationId: user.organizationId,
      actionType: 'underwriting_run',
      entityType: 'risk_output',
      entityId: riskOutput.id,
      details: {
        borrower_id: borrowerId,
        borrower_name: borrower.company_name,
        pd: assessment.pd,
        risk_rating: assessment.risk_rating,
        expected_loss: assessment.expected_loss,
        model_version: assessment.model_version
      }
    })
    
    return NextResponse.json(riskOutput)
  } catch (error: any) {
    console.error('Underwriting error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : error.message.startsWith('Forbidden') ? 403 : 500 }
    )
  }
}
