import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { requirePermission } from '@/lib/auth/permissions'
import { supabaseAdmin } from '@/lib/supabase/server'
import { generateCAM } from '@/services/cam-generator'
import { runPredefinedScenarios } from '@/services/stress-testing'
import { createAuditLog } from '@/lib/audit/logger'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ borrowerId: string }> }
) {
  try {
    // Require authentication and permission
    const user = await requireAuth()
    requirePermission(user.role, 'canGenerateCAM')
    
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
    
    // Get latest risk assessment
    const { data: riskOutput, error: riskError } = await supabaseAdmin
      .from('risk_outputs')
      .select('*')
      .eq('borrower_id', borrowerId)
      .order('timestamp', { ascending: false })
      .limit(1)
      .single()
    
    if (riskError || !riskOutput) {
      return NextResponse.json(
        { error: 'No risk assessment available. Run underwriting first.' },
        { status: 400 }
      )
    }
    
    // Run stress scenarios
    const currentExposure = riskOutput.ead
    const stressResults = runPredefinedScenarios({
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
    
    // Generate CAM with Groq
    const cam = await generateCAM({
      borrower: {
        id: borrower.id,
        company_name: borrower.company_name,
        industry: borrower.industry,
        jurisdiction: borrower.jurisdiction
      },
      financials: {
        revenue: financials.revenue,
        ebitda: financials.ebitda,
        total_debt: financials.total_debt,
        equity: financials.equity,
        cash_flow: financials.cash_flow || financials.ebitda * 0.7,
        interest_expense: financials.interest_expense || financials.total_debt * 0.08
      },
      riskAssessment: {
        pd: riskOutput.pd,
        lgd: riskOutput.lgd,
        ead: riskOutput.ead,
        expected_loss: riskOutput.expected_loss,
        risk_rating: riskOutput.risk_rating,
        recommended_limit: riskOutput.recommended_limit,
        risk_premium: riskOutput.risk_premium,
        model_version: riskOutput.model_version,
        shap_values: riskOutput.shap_values as Record<string, number>
      },
      stressResults,
      generatedBy: user.userId
    })
    
    // Save CAM report
    const { data: camReport, error: camError } = await supabaseAdmin
      .from('cam_reports')
      .insert({
        borrower_id: borrowerId,
        generated_by: user.userId,
        model_version: cam.metadata.model_version,
        groq_model: cam.metadata.groq_model,
        prompt_version: cam.metadata.prompt_version,
        content: cam
      })
      .select()
      .single()
    
    if (camError) {
      console.error('Error saving CAM report:', camError)
    }
    
    // Create audit log
    await createAuditLog({
      userId: user.clerkUserId,
      organizationId: user.organizationId,
      actionType: 'cam_generated',
      entityType: 'cam_report',
      entityId: camReport?.id,
      details: {
        borrower_id: borrowerId,
        borrower_name: borrower.company_name,
        model_version: cam.metadata.model_version,
        groq_model: cam.metadata.groq_model,
        decision: cam.recommendation.decision
      }
    })
    
    return NextResponse.json(cam)
  } catch (error: any) {
    console.error('CAM generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : error.message === 'Forbidden: Insufficient permissions' ? 403 : 500 }
    )
  }
}
