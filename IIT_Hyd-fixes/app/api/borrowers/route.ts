import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { supabaseAdmin } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    
    // Get borrowers for user's organization with RLS enforcement
    const { data: borrowers, error } = await supabaseAdmin
      .from('borrowers')
      .select(`
        *,
        financial_metrics (
          revenue,
          ebitda,
          fiscal_year
        ),
        risk_outputs (
          pd,
          risk_rating,
          ead,
          expected_loss,
          timestamp
        )
      `)
      .eq('organization_id', user.organizationId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching borrowers:', error)
      return NextResponse.json({ error: 'Failed to fetch borrowers' }, { status: 500 })
    }
    
    // Get latest risk output for each borrower
    const enrichedBorrowers = borrowers.map(borrower => {
      const latestRisk = borrower.risk_outputs?.[0]
      const latestFinancials = borrower.financial_metrics?.[0]
      
      return {
        ...borrower,
        latest_risk: latestRisk,
        latest_financials: latestFinancials
      }
    })
    
    return NextResponse.json(enrichedBorrowers)
  } catch (error: any) {
    console.error('Borrowers API error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : 500 }
    )
  }
}
