import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { supabaseAdmin } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
    
    // Fetch all borrowers with their latest risk outputs and financial metrics
    const { data: borrowers, error } = await supabaseAdmin
      .from('borrowers')
      .select(`
        id,
        company_name,
        industry,
        risk_outputs (
          pd,
          ead,
          expected_loss,
          risk_rating,
          timestamp
        ),
        financial_metrics (
          revenue,
          ebitda,
          total_debt,
          equity,
          fiscal_year
        )
      `)
      .eq('organization_id', user.organizationId)
    
    if (error) {
      console.error('Error fetching portfolio data:', error)
      return NextResponse.json({ error: 'Failed to fetch portfolio data' }, { status: 500 })
    }
    
    if (!borrowers || borrowers.length === 0) {
      return NextResponse.json({
        totalExposure: 0,
        weightedPD: 0,
        expectedLoss: 0,
        capitalUtilization: 0,
        borrowerCount: 0,
        industryExposure: [],
        riskRatingDistribution: [],
        portfolioTrend: []
      })
    }
    
    // Process each borrower to get latest metrics
    const processedBorrowers = borrowers.map(borrower => {
      // Get latest risk output (sorted by timestamp desc)
      const latestRisk = borrower.risk_outputs?.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )[0]
      
      // Get latest financial metrics
      const latestFinancials = borrower.financial_metrics?.sort((a, b) => 
        b.fiscal_year - a.fiscal_year
      )[0]
      
      return {
        id: borrower.id,
        company_name: borrower.company_name,
        industry: borrower.industry,
        pd: latestRisk?.pd || 0,
        ead: latestRisk?.ead || 0,
        expected_loss: latestRisk?.expected_loss || 0,
        risk_rating: latestRisk?.risk_rating || 'N/A',
        revenue: latestFinancials?.revenue || 0,
        ebitda: latestFinancials?.ebitda || 0
      }
    })
    
    // Calculate portfolio metrics
    const totalExposure = processedBorrowers.reduce((sum, b) => sum + (b.ead || 0), 0)
    const totalExpectedLoss = processedBorrowers.reduce((sum, b) => sum + (b.expected_loss || 0), 0)
    
    // Weighted PD calculation
    const weightedPD = totalExposure > 0
      ? processedBorrowers.reduce((sum, b) => sum + (b.pd * b.ead), 0) / totalExposure
      : 0
    
    // Capital utilization (assuming 100 Cr capital base)
    const capitalBase = 10000000000 // 100 Cr in paise
    const capitalUtilization = (totalExposure / capitalBase) * 100
    
    // Industry exposure aggregation
    const industryMap = new Map<string, number>()
    processedBorrowers.forEach(b => {
      const current = industryMap.get(b.industry) || 0
      industryMap.set(b.industry, current + b.ead)
    })
    
    const industryExposure = Array.from(industryMap.entries()).map(([name, value]) => ({
      name,
      value,
      exposure: totalExposure > 0 ? (value / totalExposure) : 0
    }))
    
    // Risk rating distribution
    const ratingMap = new Map<string, number>()
    const ratings = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'N/A']
    ratings.forEach(r => ratingMap.set(r, 0))
    
    processedBorrowers.forEach(b => {
      const rating = b.risk_rating || 'N/A'
      ratingMap.set(rating, (ratingMap.get(rating) || 0) + 1)
    })
    
    const riskRatingDistribution = Array.from(ratingMap.entries())
      .filter(([rating]) => rating !== 'N/A')
      .map(([rating, count]) => ({ rating, count }))
    
    // Portfolio trend (last 6 months) - placeholder for now
    // In production, this would query historical data
    const portfolioTrend = [
      { month: 'Jan', exposure: totalExposure * 0.88, pd: weightedPD * 1.17 },
      { month: 'Feb', exposure: totalExposure * 0.90, pd: weightedPD * 1.13 },
      { month: 'Mar', exposure: totalExposure * 0.92, pd: weightedPD * 1.08 },
      { month: 'Apr', exposure: totalExposure * 0.94, pd: weightedPD * 1.04 },
      { month: 'May', exposure: totalExposure * 0.97, pd: weightedPD * 1.02 },
      { month: 'Jun', exposure: totalExposure, pd: weightedPD }
    ]
    
    return NextResponse.json({
      totalExposure,
      weightedPD,
      expectedLoss: totalExpectedLoss,
      capitalUtilization,
      borrowerCount: processedBorrowers.length,
      industryExposure,
      riskRatingDistribution,
      portfolioTrend
    })
  } catch (error: any) {
    console.error('Portfolio metrics API error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : 500 }
    )
  }
}
