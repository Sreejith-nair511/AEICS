export const MODEL_VERSION = 'v2.1'

export type RiskRating = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'C'

const RATING_THRESHOLDS: Record<RiskRating, [number, number]> = {
  'AAA': [0.0, 0.5],
  'AA': [0.5, 1.5],
  'A': [1.5, 3.0],
  'BBB': [3.0, 5.0],
  'BB': [5.0, 10.0],
  'B': [10.0, 20.0],
  'C': [20.0, 100.0]
}

const INDUSTRY_LGD: Record<string, number> = {
  'Technology': 55.0,
  'Healthcare': 40.0,
  'Financial Services': 35.0,
  'Manufacturing': 45.0,
  'Retail': 50.0,
  'Energy': 42.0,
  'Real Estate': 38.0
}

const INDUSTRY_RISK_MULTIPLIER: Record<string, number> = {
  'Technology': 1.2,
  'Retail': 1.5,
  'Manufacturing': 1.3,
  'Healthcare': 0.9,
  'Financial Services': 0.8,
  'Energy': 1.4,
  'Real Estate': 1.1
}

export function calculatePD(
  revenue: number,
  ebitda: number,
  totalDebt: number,
  equity: number,
  cashFlow: number,
  interestExpense: number,
  industry: string
): { pd: number; shapValues: Record<string, number> } {
  // Calculate financial ratios
  const debtEquity = equity > 0 ? totalDebt / equity : 10.0
  const ebitdaMargin = revenue > 0 ? (ebitda / revenue) * 100 : 0.0
  const dscr = interestExpense > 0 ? ebitda / interestExpense : 5.0
  const leverage = ebitda > 0 ? totalDebt / ebitda : 10.0
  
  // Feature contributions
  const features = {
    'Leverage Ratio': Math.min(leverage * 0.8, 15.0),
    'Debt/Equity': Math.min(debtEquity * 0.6, 12.0),
    'DSCR': Math.max(0, (2.0 - dscr) * 3.0),
    'EBITDA Margin': Math.max(0, (15.0 - ebitdaMargin) * 0.3),
    'Cash Flow': revenue > 0 ? Math.max(0, ((0.1 * revenue - cashFlow) / revenue) * 10) : 5.0
  }
  
  // Industry risk adjustment
  const industryMultiplier = INDUSTRY_RISK_MULTIPLIER[industry] || 1.0
  const basePD = Object.values(features).reduce((sum, val) => sum + val, 0) * industryMultiplier
  
  // Logistic transformation
  const pd = 100 / (1 + Math.exp(-0.15 * (basePD - 10)))
  
  // Normalize SHAP values
  const totalContrib = Object.values(features).reduce((sum, val) => sum + val, 0)
  const shapValues = totalContrib > 0
    ? Object.fromEntries(Object.entries(features).map(([k, v]) => [k, (v / totalContrib) * pd]))
    : features
  
  return { pd: Number(pd.toFixed(2)), shapValues }
}

export function calculateLGD(industry: string, collateralCoverage: number = 0.7): number {
  const baseLGD = INDUSTRY_LGD[industry] || 45.0
  const adjustedLGD = baseLGD * (1 - collateralCoverage * 0.3)
  return Number(adjustedLGD.toFixed(2))
}

export function calculateEAD(exposure: number, utilization: number = 0.85): number {
  return Number((exposure * utilization).toFixed(2))
}

export function calculateExpectedLoss(pd: number, lgd: number, ead: number): number {
  const el = (pd / 100) * (lgd / 100) * ead
  return Number(el.toFixed(4))
}

export function getRiskRating(pd: number): RiskRating {
  for (const [rating, [low, high]] of Object.entries(RATING_THRESHOLDS)) {
    if (pd >= low && pd < high) {
      return rating as RiskRating
    }
  }
  return 'C'
}

export function calculateRecommendedLimit(
  revenue: number,
  ebitda: number,
  pd: number,
  currentExposure: number
): number {
  const revenueBased = revenue * 0.15
  const ebitdaBased = ebitda * 3.0
  const baseLimit = Math.min(revenueBased, ebitdaBased)
  
  let riskFactor = 1.0
  if (pd < 2.0) riskFactor = 1.2
  else if (pd < 4.0) riskFactor = 1.0
  else if (pd < 7.0) riskFactor = 0.8
  else riskFactor = 0.6
  
  const recommended = baseLimit * riskFactor
  return Number(Math.max(recommended, currentExposure * 1.1).toFixed(2))
}

export function calculateRiskPremium(pd: number, lgd: number, baseRate: number = 4.0): number {
  const elRate = (pd / 100) * (lgd / 100) * 100
  const premium = elRate * 2.5 + (pd / 100) * 50
  const totalRate = baseRate + premium
  return Number(totalRate.toFixed(2))
}

export function runFullAssessment(params: {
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
  const { pd, shapValues } = calculatePD(
    params.revenue,
    params.ebitda,
    params.totalDebt,
    params.equity,
    params.cashFlow,
    params.interestExpense,
    params.industry
  )
  
  const lgd = calculateLGD(params.industry)
  const ead = calculateEAD(params.currentExposure)
  const expectedLoss = calculateExpectedLoss(pd, lgd, ead)
  const riskRating = getRiskRating(pd)
  const recommendedLimit = calculateRecommendedLimit(
    params.revenue,
    params.ebitda,
    pd,
    params.currentExposure
  )
  const riskPremium = calculateRiskPremium(pd, lgd)
  
  return {
    borrower_id: params.borrowerId,
    pd,
    lgd,
    ead,
    expected_loss: expectedLoss,
    risk_rating: riskRating,
    recommended_limit: recommendedLimit,
    risk_premium: riskPremium,
    model_version: MODEL_VERSION,
    shap_values: shapValues
  }
}
