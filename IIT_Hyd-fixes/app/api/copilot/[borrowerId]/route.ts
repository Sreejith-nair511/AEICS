import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { supabaseAdmin } from '@/lib/supabase/server'
import { createAuditLog } from '@/lib/audit/logger'
import { 
  processCopilotQuery, 
  generateCovenantSuggestions,
  generateCreditCommitteeNotes,
  compareToBenchmarks,
  CopilotContext
} from '@/services/copilot-agent'
import { z } from 'zod'

const CopilotQuerySchema = z.object({
  query: z.string().min(1).max(1000),
  action: z.enum(['chat', 'covenants', 'committee_notes', 'benchmarks']).optional(),
  conversation_history: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
    timestamp: z.string()
  })).optional()
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ borrowerId: string }> }
) {
  try {
    const user = await requireAuth()
    const { borrowerId } = await params
    
    // Validate request
    const body = await request.json()
    const { query, action = 'chat', conversation_history = [] } = CopilotQuerySchema.parse(body)
    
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
      return NextResponse.json({ error: 'No risk assessment available' }, { status: 400 })
    }
    
    // Get stress results
    const { data: stressResults } = await supabaseAdmin
      .from('stress_scenarios')
      .select('*')
      .eq('borrower_id', borrowerId)
      .order('created_at', { ascending: false })
      .limit(4)
    
    // Type assertions for Supabase data
    const borrowerData = borrower as any
    const financialsData = financials as any
    const riskData = riskOutput as any
    
    // Calculate derived metrics with type safety
    const revenue = Number(financialsData.revenue) || 0
    const ebitda = Number(financialsData.ebitda) || 0
    const totalDebt = Number(financialsData.total_debt) || 0
    const equity = Number(financialsData.equity) || 0
    const interestExpense = Number(financialsData.interest_expense) || 0
    const cashFlow = Number(financialsData.cash_flow) || 0
    
    const ebitdaMargin = revenue > 0 ? (ebitda / revenue) * 100 : 0
    const debtEquityRatio = equity > 0 ? totalDebt / equity : 0
    const dscr = interestExpense > 0 ? ebitda / interestExpense : 0
    
    // Build context
    const context: CopilotContext = {
      borrower: {
        id: String(borrowerData.id),
        company_name: String(borrowerData.company_name),
        industry: String(borrowerData.industry),
        jurisdiction: String(borrowerData.jurisdiction)
      },
      financials: {
        revenue,
        ebitda,
        ebitda_margin: ebitdaMargin,
        total_debt: totalDebt,
        equity,
        debt_equity_ratio: debtEquityRatio,
        dscr,
        cash_flow: cashFlow || ebitda * 0.7
      },
      riskAssessment: {
        pd: Number(riskData.pd),
        lgd: Number(riskData.lgd),
        ead: Number(riskData.ead),
        expected_loss: Number(riskData.expected_loss),
        risk_rating: String(riskData.risk_rating),
        recommended_limit: Number(riskData.recommended_limit),
        risk_premium: Number(riskData.risk_premium),
        shap_values: (riskData.shap_values as Record<string, number>) || {}
      },
      stressResults: stressResults?.reduce((acc, s: any) => {
        acc[s.scenario_name] = s
        return acc
      }, {} as Record<string, any>) || {},
      industryBenchmarks: {
        avg_pd: 2.8,
        avg_dscr: 2.1,
        avg_debt_equity: 1.5
      }
    }
    
    let response: string
    
    // Handle different actions
    switch (action) {
      case 'covenants':
        const covenants = generateCovenantSuggestions(context)
        response = `SUGGESTED COVENANTS:\n\n${covenants.map((c, i) => `${i + 1}. ${c}`).join('\n')}`
        break
        
      case 'committee_notes':
        response = generateCreditCommitteeNotes(context)
        break
        
      case 'benchmarks':
        response = compareToBenchmarks(context)
        break
        
      case 'chat':
      default:
        response = await processCopilotQuery(query, context, conversation_history)
        break
    }
    
    // Create audit log
    await createAuditLog({
      userId: user.clerkUserId,
      organizationId: user.organizationId,
      actionType: 'underwriting_run',
      entityType: 'borrower',
      entityId: borrowerId,
      details: {
        action,
        query: query.substring(0, 100),
        borrower_name: String(borrowerData.company_name)
      }
    })
    
    return NextResponse.json({
      response,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error('Copilot error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : 500 }
    )
  }
}
