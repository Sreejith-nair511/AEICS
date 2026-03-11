import { generateCAMNarrative, GROQ_MODEL, PROMPT_VERSION } from '@/lib/groq/client'

export async function generateCAM(params: {
  borrower: {
    id: string
    company_name: string
    industry: string
    jurisdiction: string
  }
  financials: {
    revenue: number
    ebitda: number
    total_debt: number
    equity: number
    cash_flow: number
    interest_expense: number
  }
  riskAssessment: {
    pd: number
    lgd: number
    ead: number
    expected_loss: number
    risk_rating: string
    recommended_limit: number
    risk_premium: number
    model_version: string
    shap_values: Record<string, number>
  }
  stressResults: Record<string, any>
  generatedBy: string
}) {
  const { borrower, financials, riskAssessment, stressResults } = params
  
  // Calculate derived metrics
  const ebitdaMargin = financials.revenue > 0 ? (financials.ebitda / financials.revenue) * 100 : 0
  const debtEquityRatio = financials.equity > 0 ? financials.total_debt / financials.equity : 0
  const dscr = financials.interest_expense > 0 ? financials.ebitda / financials.interest_expense : 0
  const leverage = financials.ebitda > 0 ? financials.total_debt / financials.ebitda : 0
  
  // Identify key strengths
  const keyStrengths: string[] = []
  if (riskAssessment.risk_rating === 'AAA' || riskAssessment.risk_rating === 'AA') {
    keyStrengths.push(`Strong credit profile with ${riskAssessment.risk_rating} rating`)
  }
  if (ebitdaMargin > 20) {
    keyStrengths.push(`Healthy EBITDA margin of ${ebitdaMargin.toFixed(1)}%`)
  }
  if (dscr >= 2.0) {
    keyStrengths.push(`Strong debt servicing capability with DSCR of ${dscr.toFixed(2)}x`)
  }
  if (debtEquityRatio < 1.5) {
    keyStrengths.push(`Conservative leverage with Debt/Equity of ${debtEquityRatio.toFixed(2)}x`)
  }
  if (keyStrengths.length === 0) {
    keyStrengths.push(`Established presence in ${borrower.industry} sector`)
  }
  
  // Identify key concerns
  const keyConcerns: string[] = []
  if (riskAssessment.pd > 5.0) {
    keyConcerns.push(`Elevated default probability of ${riskAssessment.pd}%`)
  }
  if (debtEquityRatio > 2.5) {
    keyConcerns.push(`High leverage with Debt/Equity of ${debtEquityRatio.toFixed(2)}x`)
  }
  if (dscr < 1.5) {
    keyConcerns.push(`Moderate debt servicing with DSCR of ${dscr.toFixed(2)}x`)
  }
  if (ebitdaMargin < 10) {
    keyConcerns.push(`Thin EBITDA margin of ${ebitdaMargin.toFixed(1)}%`)
  }
  if (keyConcerns.length === 0) {
    keyConcerns.push('No material concerns identified')
  }
  
  // Generate LLM narratives
  const narratives = await generateCAMNarrative({
    company_name: borrower.company_name,
    industry: borrower.industry,
    risk_rating: riskAssessment.risk_rating,
    pd: riskAssessment.pd,
    recommended_limit: riskAssessment.recommended_limit,
    proposed_rate: riskAssessment.risk_premium,
    revenue: financials.revenue,
    ebitda: financials.ebitda,
    ebitda_margin: ebitdaMargin,
    total_debt: financials.total_debt,
    equity: financials.equity,
    debt_equity_ratio: debtEquityRatio,
    dscr,
    key_strengths: keyStrengths,
    key_concerns: keyConcerns
  })
  
  // Determine recommendation decision
  let decision = 'APPROVE'
  let rationale = narratives.recommendation_rationale
  
  if (riskAssessment.pd >= 8.0) {
    decision = 'DECLINE'
  } else if (riskAssessment.pd >= 5.0) {
    decision = 'CONDITIONAL APPROVAL'
  } else if (riskAssessment.pd >= 3.0) {
    decision = 'APPROVE WITH CONDITIONS'
  }
  
  // Generate approval conditions
  const conditions: string[] = [
    'Execution of loan documentation',
    'Creation of security as per sanction terms',
    'Submission of post-dated cheques',
    'Insurance coverage on assets'
  ]
  
  if (riskAssessment.pd > 3.0) {
    conditions.push('Enhanced collateral coverage of 1.5x')
  }
  if (riskAssessment.pd > 5.0) {
    conditions.push('Monthly financial reporting instead of quarterly')
  }
  
  // Generate covenants
  const covenants = [
    {
      type: 'Financial',
      covenant: 'Minimum DSCR',
      threshold: '1.25x',
      frequency: 'Quarterly'
    },
    {
      type: 'Financial',
      covenant: 'Maximum Debt/Equity',
      threshold: '2.0x',
      frequency: 'Quarterly'
    },
    {
      type: 'Financial',
      covenant: 'Minimum Net Worth',
      threshold: `₹${(financials.equity * 0.9).toFixed(1)}Cr`,
      frequency: 'Annual'
    },
    {
      type: 'Operational',
      covenant: 'Audited Financials',
      threshold: 'Within 90 days of FY end',
      frequency: 'Annual'
    },
    {
      type: 'Operational',
      covenant: 'No material litigation',
      threshold: 'Immediate disclosure',
      frequency: 'Ongoing'
    }
  ]
  
  // Construct full CAM
  const cam = {
    metadata: {
      borrower_id: borrower.id,
      company_name: borrower.company_name,
      generated_at: new Date().toISOString(),
      generated_by: params.generatedBy,
      model_version: riskAssessment.model_version,
      groq_model: GROQ_MODEL,
      prompt_version: PROMPT_VERSION,
      jurisdiction: borrower.jurisdiction
    },
    executive_summary: {
      company: borrower.company_name,
      industry: borrower.industry,
      risk_rating: riskAssessment.risk_rating,
      pd: riskAssessment.pd,
      recommended_limit: riskAssessment.recommended_limit,
      proposed_rate: riskAssessment.risk_premium,
      key_strengths: keyStrengths,
      key_concerns: keyConcerns,
      narrative: narratives.executive_summary
    },
    business_overview: {
      company_name: borrower.company_name,
      industry: borrower.industry,
      jurisdiction: borrower.jurisdiction,
      narrative: narratives.business_overview
    },
    financial_analysis: {
      revenue: financials.revenue,
      ebitda: financials.ebitda,
      ebitda_margin: Number(ebitdaMargin.toFixed(2)),
      total_debt: financials.total_debt,
      equity: financials.equity,
      debt_equity_ratio: Number(debtEquityRatio.toFixed(2)),
      dscr: Number(dscr.toFixed(2)),
      leverage: Number(leverage.toFixed(2)),
      narrative: narratives.financial_analysis
    },
    risk_assessment: {
      probability_of_default: riskAssessment.pd,
      loss_given_default: riskAssessment.lgd,
      exposure_at_default: riskAssessment.ead,
      expected_loss: riskAssessment.expected_loss,
      risk_rating: riskAssessment.risk_rating,
      key_risk_drivers: riskAssessment.shap_values,
      stress_test_results: {
        mild_recession: stressResults['Mild Recession'] || {},
        severe_recession: stressResults['Severe Recession'] || {}
      },
      narrative: narratives.risk_assessment
    },
    facility_structure: {
      facility_type: 'Term Loan / Working Capital',
      proposed_limit: riskAssessment.recommended_limit,
      tenor: '36 months',
      interest_rate: riskAssessment.risk_premium,
      security: 'First charge on current assets and movable fixed assets',
      collateral_coverage: '1.25x',
      repayment: 'Quarterly installments after 6-month moratorium'
    },
    recommendation: {
      decision,
      rationale,
      proposed_limit: riskAssessment.recommended_limit,
      proposed_rate: riskAssessment.risk_premium,
      conditions
    },
    covenants
  }
  
  return cam
}
