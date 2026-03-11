import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
})

const COPILOT_MODEL = 'llama-3.3-70b-versatile'

export interface CopilotContext {
  borrower: {
    id: string
    company_name: string
    industry: string
    jurisdiction: string
  }
  financials: {
    revenue: number
    ebitda: number
    ebitda_margin: number
    total_debt: number
    equity: number
    debt_equity_ratio: number
    dscr: number
    cash_flow: number
  }
  riskAssessment: {
    pd: number
    lgd: number
    ead: number
    expected_loss: number
    risk_rating: string
    recommended_limit: number
    risk_premium: number
    shap_values: Record<string, number>
  }
  stressResults?: Record<string, any>
  industryBenchmarks?: {
    avg_pd: number
    avg_dscr: number
    avg_debt_equity: number
  }
}

export interface CopilotMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
}

const SYSTEM_PROMPT = `You are an AI Underwriting Copilot for an Indian NBFC credit decisioning platform.

CRITICAL RULES:
1. You are assisting professional underwriters, not making decisions for them
2. Use formal, institutional language aligned with RBI NBFC guidelines
3. NEVER generate financial numbers - only reference provided data
4. Be precise, factual, and risk-focused
5. No creative writing or speculation
6. Always cite data sources when explaining
7. Use Indian financial terminology (Crores, Lakhs, DSCR, etc.)

YOUR CAPABILITIES:
- Explain risk drivers and SHAP values
- Summarize financial trends
- Compare borrower vs industry benchmarks
- Suggest covenants based on risk profile
- Draft credit committee notes
- Answer structured queries about the borrower

YOUR LIMITATIONS:
- You cannot approve or reject loans
- You cannot generate new financial metrics
- You cannot access external data
- You provide analysis, not decisions

TONE: Professional, analytical, regulatory-aware, risk-focused.`

export async function processCopilotQuery(
  query: string,
  context: CopilotContext,
  conversationHistory: CopilotMessage[]
): Promise<string> {
  // Build context summary
  const contextSummary = `
BORROWER CONTEXT:
Company: ${context.borrower.company_name}
Industry: ${context.borrower.industry}
Jurisdiction: ${context.borrower.jurisdiction}

FINANCIAL METRICS:
Revenue: ₹${context.financials.revenue}Cr
EBITDA: ₹${context.financials.ebitda}Cr (Margin: ${context.financials.ebitda_margin.toFixed(1)}%)
Total Debt: ₹${context.financials.total_debt}Cr
Equity: ₹${context.financials.equity}Cr
Debt/Equity: ${context.financials.debt_equity_ratio.toFixed(2)}x
DSCR: ${context.financials.dscr.toFixed(2)}x
Cash Flow: ₹${context.financials.cash_flow}Cr

RISK ASSESSMENT:
PD: ${context.riskAssessment.pd}%
LGD: ${context.riskAssessment.lgd}%
EAD: ₹${context.riskAssessment.ead}Cr
Expected Loss: ₹${context.riskAssessment.expected_loss}Cr
Risk Rating: ${context.riskAssessment.risk_rating}
Recommended Limit: ₹${context.riskAssessment.recommended_limit}Cr
Risk Premium: ${context.riskAssessment.risk_premium}%

RISK DRIVERS (SHAP Values):
${Object.entries(context.riskAssessment.shap_values)
  .map(([driver, value]) => `- ${driver}: ${value.toFixed(2)}`)
  .join('\n')}

${context.industryBenchmarks ? `
INDUSTRY BENCHMARKS (${context.borrower.industry}):
Average PD: ${context.industryBenchmarks.avg_pd}%
Average DSCR: ${context.industryBenchmarks.avg_dscr}x
Average Debt/Equity: ${context.industryBenchmarks.avg_debt_equity}x
` : ''}

${context.stressResults ? `
STRESS TEST RESULTS AVAILABLE:
- Mild Recession
- Severe Recession
- Industry Crisis
- Rate Shock
` : ''}
`

  // Build conversation messages
  const messages: any[] = [
    {
      role: 'system',
      content: SYSTEM_PROMPT
    },
    {
      role: 'system',
      content: `Current borrower context:\n${contextSummary}`
    }
  ]

  // Add conversation history (last 10 messages)
  const recentHistory = conversationHistory.slice(-10)
  for (const msg of recentHistory) {
    if (msg.role !== 'system') {
      messages.push({
        role: msg.role,
        content: msg.content
      })
    }
  }

  // Add current query
  messages.push({
    role: 'user',
    content: query
  })

  try {
    const completion = await groq.chat.completions.create({
      messages,
      model: COPILOT_MODEL,
      temperature: 0.3,
      max_tokens: 1000,
    })

    return completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response. Please try rephrasing your question.'
  } catch (error) {
    console.error('Copilot error:', error)
    throw new Error('Failed to process copilot query')
  }
}

export function generateCovenantSuggestions(context: CopilotContext): string[] {
  const suggestions: string[] = []
  
  // DSCR covenant
  const minDscr = context.financials.dscr >= 2.0 ? 1.5 : 1.25
  suggestions.push(`Maintain minimum DSCR of ${minDscr}x (Current: ${context.financials.dscr.toFixed(2)}x)`)
  
  // Debt/Equity covenant
  const maxDebtEquity = context.financials.debt_equity_ratio <= 1.5 ? 2.0 : 1.8
  suggestions.push(`Maximum Debt/Equity ratio of ${maxDebtEquity}x (Current: ${context.financials.debt_equity_ratio.toFixed(2)}x)`)
  
  // Net worth covenant
  const minNetWorth = context.financials.equity * 0.9
  suggestions.push(`Minimum Net Worth of ₹${minNetWorth.toFixed(1)}Cr`)
  
  // PD-based covenants
  if (context.riskAssessment.pd > 3.0) {
    suggestions.push('Monthly financial reporting (elevated risk profile)')
    suggestions.push('Enhanced collateral coverage of 1.5x')
  } else {
    suggestions.push('Quarterly financial reporting')
    suggestions.push('Standard collateral coverage of 1.25x')
  }
  
  // Industry-specific
  if (context.borrower.industry === 'Retail' || context.borrower.industry === 'Manufacturing') {
    suggestions.push('Minimum inventory turnover ratio monitoring')
  }
  
  // Standard covenants
  suggestions.push('Audited financials within 90 days of FY end')
  suggestions.push('No material litigation without disclosure')
  suggestions.push('No change in management without prior approval')
  
  return suggestions
}

export function generateCreditCommitteeNotes(context: CopilotContext): string {
  const { borrower, financials, riskAssessment } = context
  
  const decision = riskAssessment.pd < 3.0 ? 'RECOMMEND APPROVAL' : 
                   riskAssessment.pd < 5.0 ? 'RECOMMEND CONDITIONAL APPROVAL' :
                   riskAssessment.pd < 8.0 ? 'RECOMMEND ENHANCED DUE DILIGENCE' :
                   'RECOMMEND DECLINE'
  
  return `CREDIT COMMITTEE MEMORANDUM

Borrower: ${borrower.company_name}
Industry: ${borrower.industry}
Date: ${new Date().toLocaleDateString('en-IN')}

EXECUTIVE SUMMARY:
${borrower.company_name} is a ${borrower.industry} company seeking credit facilities. Based on comprehensive financial analysis and risk assessment, the borrower has been assigned a risk rating of ${riskAssessment.risk_rating} with a PD of ${riskAssessment.pd}%.

FINANCIAL HIGHLIGHTS:
- Revenue: ₹${financials.revenue}Cr with EBITDA margin of ${financials.ebitda_margin.toFixed(1)}%
- Debt/Equity: ${financials.debt_equity_ratio.toFixed(2)}x
- DSCR: ${financials.dscr.toFixed(2)}x
- Cash Flow: ₹${financials.cash_flow}Cr

RISK ASSESSMENT:
- Probability of Default: ${riskAssessment.pd}%
- Expected Loss: ₹${riskAssessment.expected_loss}Cr
- Risk Rating: ${riskAssessment.risk_rating}

KEY RISK DRIVERS:
${Object.entries(riskAssessment.shap_values)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3)
  .map(([driver, value]) => `- ${driver}: ${value.toFixed(2)}`)
  .join('\n')}

RECOMMENDATION:
${decision}

Proposed Limit: ₹${riskAssessment.recommended_limit}Cr
Proposed Rate: ${riskAssessment.risk_premium}%

${riskAssessment.pd > 3.0 ? 'CONDITIONS:\n- Enhanced monitoring\n- Quarterly covenant compliance\n- Additional collateral may be required' : ''}

Prepared by: AI Underwriting Copilot
Model Version: ${riskAssessment.risk_rating} Assessment Framework
`
}

export function compareToBenchmarks(context: CopilotContext): string {
  if (!context.industryBenchmarks) {
    return 'Industry benchmark data not available.'
  }
  
  const { financials, riskAssessment, industryBenchmarks, borrower } = context
  
  const pdComparison = riskAssessment.pd < industryBenchmarks.avg_pd ? 'BETTER' : 'WORSE'
  const dscrComparison = financials.dscr > industryBenchmarks.avg_dscr ? 'BETTER' : 'WORSE'
  const deComparison = financials.debt_equity_ratio < industryBenchmarks.avg_debt_equity ? 'BETTER' : 'WORSE'
  
  return `INDUSTRY BENCHMARK COMPARISON (${borrower.industry} Sector)

PD Comparison:
- Borrower: ${riskAssessment.pd}%
- Industry Average: ${industryBenchmarks.avg_pd}%
- Assessment: ${pdComparison} than industry average

DSCR Comparison:
- Borrower: ${financials.dscr.toFixed(2)}x
- Industry Average: ${industryBenchmarks.avg_dscr.toFixed(2)}x
- Assessment: ${dscrComparison} than industry average

Debt/Equity Comparison:
- Borrower: ${financials.debt_equity_ratio.toFixed(2)}x
- Industry Average: ${industryBenchmarks.avg_debt_equity.toFixed(2)}x
- Assessment: ${deComparison} than industry average

OVERALL ASSESSMENT:
${borrower.company_name} ${pdComparison === 'BETTER' && dscrComparison === 'BETTER' ? 'demonstrates stronger credit metrics than industry peers' : 'shows mixed performance relative to industry benchmarks'}.
`
}
