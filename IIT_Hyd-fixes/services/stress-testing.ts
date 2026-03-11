import { runFullAssessment } from './risk-engine'

export function applyStressScenario(params: {
  borrowerId: string
  revenue: number
  ebitda: number
  totalDebt: number
  equity: number
  cashFlow: number
  interestExpense: number
  industry: string
  currentExposure: number
  revenueShock: number
  marginShock: number
  interestShock: number
}) {
  // Apply revenue shock
  const stressedRevenue = params.revenue * (1 + params.revenueShock / 100)
  
  // Calculate current EBITDA margin
  const currentMargin = params.revenue > 0 ? (params.ebitda / params.revenue) * 100 : 0
  
  // Apply margin shock
  const stressedMargin = Math.max(currentMargin + params.marginShock, 0)
  
  // Calculate stressed EBITDA
  const stressedEbitda = stressedRevenue * (stressedMargin / 100)
  
  // Apply interest rate shock
  const stressedInterestExpense = params.interestExpense * (1 + params.interestShock / 100)
  
  // Adjust cash flow proportionally
  const cashFlowRatio = params.ebitda > 0 ? params.cashFlow / params.ebitda : 0.6
  const stressedCashFlow = stressedEbitda * cashFlowRatio
  
  // Calculate stressed DSCR
  const stressedDscr = stressedInterestExpense > 0 ? stressedEbitda / stressedInterestExpense : 5.0
  
  // Run risk assessment with stressed values
  const assessment = runFullAssessment({
    borrowerId: params.borrowerId,
    revenue: stressedRevenue,
    ebitda: stressedEbitda,
    totalDebt: params.totalDebt,
    equity: params.equity,
    cashFlow: stressedCashFlow,
    interestExpense: stressedInterestExpense,
    industry: params.industry,
    currentExposure: params.currentExposure
  })
  
  return {
    stressed_revenue: Number(stressedRevenue.toFixed(2)),
    stressed_ebitda: Number(stressedEbitda.toFixed(2)),
    stressed_margin: Number(stressedMargin.toFixed(2)),
    stressed_dscr: Number(stressedDscr.toFixed(2)),
    stressed_pd: assessment.pd,
    stressed_lgd: assessment.lgd,
    stressed_ead: assessment.ead,
    stressed_expected_loss: assessment.expected_loss,
    stressed_risk_rating: assessment.risk_rating,
    stressed_limit: assessment.recommended_limit,
    stressed_risk_premium: assessment.risk_premium
  }
}

export const PREDEFINED_SCENARIOS = {
  'Mild Recession': {
    revenue_shock: -10,
    margin_shock: -2,
    interest_shock: 100
  },
  'Severe Recession': {
    revenue_shock: -25,
    margin_shock: -5,
    interest_shock: 200
  },
  'Industry Crisis': {
    revenue_shock: -35,
    margin_shock: -8,
    interest_shock: 300
  },
  'Rate Shock Only': {
    revenue_shock: 0,
    margin_shock: 0,
    interest_shock: 400
  }
}

export function runPredefinedScenarios(params: {
  borrowerId: string
  revenue: number
  ebitda: number
  totalDebt: number
  equity: number
  cashFlow: number
  interestExpense: number
  industry: string
  currentExposure: number
}) {
  const results: Record<string, any> = {}
  
  for (const [scenarioName, shocks] of Object.entries(PREDEFINED_SCENARIOS)) {
    const result = applyStressScenario({
      ...params,
      revenueShock: shocks.revenue_shock,
      marginShock: shocks.margin_shock,
      interestShock: shocks.interest_shock
    })
    
    results[scenarioName] = {
      scenario_name: scenarioName,
      revenue_shock: shocks.revenue_shock,
      margin_shock: shocks.margin_shock,
      interest_shock: shocks.interest_shock,
      ...result
    }
  }
  
  return results
}
