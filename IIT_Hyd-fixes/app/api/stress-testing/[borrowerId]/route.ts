import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { requirePermission } from '@/lib/auth/permissions'
import { supabaseAdmin } from '@/lib/supabase/server'
import { applyStressScenario, runPredefinedScenarios } from '@/services/stress-testing'
import { validateRiskMetrics, logValidationErrors } from '@/lib/validation/metrics'
import { createAuditLog } from '@/lib/audit/logger'
import { z } from 'zod'

const StressScenarioSchema = z.object({
  revenue_shock: z.number().min(-100).max(100),
  margin_shock: z.number().min(-100).max(100),
  interest_shock: z.number().min(-100).max(500)
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ borrowerId: string }> }
) {
  try {
    // Require authentication and permission
    const user = await requireAuth()
    requirePermission(user.role, 'canRunStressTests')
    
    const { borrowerId } = await params
    
    // Validate request body
    const body = await request.json()
    const scenario = StressScenarioSchema.parse(body)
    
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
    
    const currentExposure = financials.revenue * 0.15
    
    // Run stress test
    const result = applyStressScenario({
      borrowerId,
      revenue: financials.revenue,
      ebitda: financials.ebitda,
      totalDebt: financials.total_debt,
      equity: financials.equity,
      cashFlow: financials.cash_flow || financials.ebitda * 0.7,
      interestExpense: financials.interest_expense || financials.total_debt * 0.08,
      industry: borrower.industry,
      currentExposure,
      revenueShock: scenario.revenue_shock,
      marginShock: scenario.margin_shock,
      interestShock: scenario.interest_shock
    })
    
    // Validate stressed metrics
    const validationResult = validateRiskMetrics({
      pd: result.stressed_pd,
      lgd: result.baseline_lgd,
      ead: result.stressed_limit,
      expectedLoss: result.stressed_expected_loss,
      dscr: result.stressed_dscr
    })
    
    // Log validation errors/warnings
    logValidationErrors(`Stress Test ${borrowerId}`, validationResult)
    
    // If validation fails, return error
    if (!validationResult.valid) {
      return NextResponse.json({
        error: 'Stressed metric validation failed',
        details: validationResult.errors
      }, { status: 400 })
    }
    
    // Save stress scenario
    const { data: savedScenario } = await supabaseAdmin.from('stress_scenarios').insert({
      borrower_id: borrowerId,
      scenario_name: 'Custom',
      revenue_shock: scenario.revenue_shock,
      margin_shock: scenario.margin_shock,
      interest_shock: scenario.interest_shock,
      stressed_pd: result.stressed_pd,
      stressed_limit: result.stressed_limit,
      stressed_expected_loss: result.stressed_expected_loss,
      stressed_dscr: result.stressed_dscr
    }).select().single()
    
    // Create audit log
    await createAuditLog({
      userId: user.clerkUserId,
      organizationId: user.organizationId,
      actionType: 'stress_test_run',
      entityType: 'stress_scenario',
      entityId: savedScenario?.id,
      details: {
        borrower_id: borrowerId,
        borrower_name: borrower.company_name,
        scenario: 'Custom',
        revenue_shock: scenario.revenue_shock,
        margin_shock: scenario.margin_shock,
        interest_shock: scenario.interest_shock,
        stressed_pd: result.stressed_pd
      }
    })
    
    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Stress testing error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : error.message === 'Forbidden: Insufficient permissions' ? 403 : 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ borrowerId: string }> }
) {
  try {
    // Require authentication and permission
    const user = await requireAuth()
    requirePermission(user.role, 'canRunStressTests')
    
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
    
    const currentExposure = financials.revenue * 0.15
    
    // Run predefined scenarios
    const results = runPredefinedScenarios({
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
    
    return NextResponse.json(results)
  } catch (error: any) {
    console.error('Predefined scenarios error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : error.message === 'Forbidden: Insufficient permissions' ? 403 : 500 }
    )
  }
}
