import Groq from 'groq-sdk'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
})

export const GROQ_MODEL = 'llama-3.3-70b-versatile'
export const PROMPT_VERSION = 'v1.0'

export async function generateCAMNarrative(structuredData: {
  company_name: string
  industry: string
  risk_rating: string
  pd: number
  recommended_limit: number
  proposed_rate: number
  revenue: number
  ebitda: number
  ebitda_margin: number
  total_debt: number
  equity: number
  debt_equity_ratio: number
  dscr: number
  key_strengths: string[]
  key_concerns: string[]
}): Promise<{
  executive_summary: string
  business_overview: string
  financial_analysis: string
  risk_assessment: string
  recommendation_rationale: string
}> {
  const prompt = `You are a credit analyst at an Indian NBFC writing a Credit Appraisal Memorandum (CAM).

CRITICAL RULES:
1. DO NOT generate any numbers. All numbers are provided in the data.
2. Write in formal, institutional tone.
3. Use Indian financial terminology.
4. Be concise and factual.
5. No creative writing or speculation.
6. Reference only the provided data.

BORROWER DATA:
Company: ${structuredData.company_name}
Industry: ${structuredData.industry}
Risk Rating: ${structuredData.risk_rating}
PD: ${structuredData.pd}%
Recommended Limit: ₹${structuredData.recommended_limit}Cr
Proposed Rate: ${structuredData.proposed_rate}%

FINANCIALS:
Revenue: ₹${structuredData.revenue}Cr
EBITDA: ₹${structuredData.ebitda}Cr
EBITDA Margin: ${structuredData.ebitda_margin}%
Total Debt: ₹${structuredData.total_debt}Cr
Equity: ₹${structuredData.equity}Cr
Debt/Equity: ${structuredData.debt_equity_ratio}x
DSCR: ${structuredData.dscr}x

KEY STRENGTHS:
${structuredData.key_strengths.map((s, i) => `${i + 1}. ${s}`).join('\n')}

KEY CONCERNS:
${structuredData.key_concerns.map((c, i) => `${i + 1}. ${c}`).join('\n')}

Generate the following sections (2-3 sentences each):

1. EXECUTIVE_SUMMARY: Brief overview of the credit proposal
2. BUSINESS_OVERVIEW: Company's business model and market position
3. FINANCIAL_ANALYSIS: Assessment of financial health
4. RISK_ASSESSMENT: Credit risk evaluation
5. RECOMMENDATION_RATIONALE: Justification for approval/decline decision

Format your response as JSON:
{
  "executive_summary": "...",
  "business_overview": "...",
  "financial_analysis": "...",
  "risk_assessment": "...",
  "recommendation_rationale": "..."
}`

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a professional credit analyst. Write formal, institutional CAM narratives. Never generate numbers.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      model: GROQ_MODEL,
      temperature: 0.3,
      max_tokens: 1500,
      response_format: { type: 'json_object' }
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from Groq')
    }

    return JSON.parse(content)
  } catch (error) {
    console.error('Groq API error:', error)
    // Fallback to template-based narrative
    return {
      executive_summary: `${structuredData.company_name} is a ${structuredData.industry} company seeking credit facilities. The company has been assigned a risk rating of ${structuredData.risk_rating} with a PD of ${structuredData.pd}%. Based on comprehensive financial analysis, a credit limit of ₹${structuredData.recommended_limit}Cr is recommended at ${structuredData.proposed_rate}% interest rate.`,
      business_overview: `${structuredData.company_name} operates in the ${structuredData.industry} sector with established market presence. The company demonstrates operational capabilities and maintains relationships with key stakeholders in its industry segment.`,
      financial_analysis: `The company reported revenue of ₹${structuredData.revenue}Cr with EBITDA of ₹${structuredData.ebitda}Cr, reflecting an EBITDA margin of ${structuredData.ebitda_margin}%. The debt-equity ratio stands at ${structuredData.debt_equity_ratio}x with DSCR of ${structuredData.dscr}x, indicating ${structuredData.dscr >= 1.5 ? 'adequate' : 'moderate'} debt servicing capability.`,
      risk_assessment: `Credit risk assessment indicates a PD of ${structuredData.pd}%, placing the borrower in the ${structuredData.risk_rating} rating category. Key risk drivers have been evaluated through quantitative analysis. ${structuredData.key_concerns.length > 0 ? 'Certain concerns require monitoring and mitigation through appropriate covenants.' : 'The risk profile is within acceptable parameters.'}`,
      recommendation_rationale: `Based on financial strength, business fundamentals, and risk assessment, ${structuredData.pd < 5 ? 'approval is recommended' : 'conditional approval is recommended'} for a credit facility of ₹${structuredData.recommended_limit}Cr. The proposed interest rate of ${structuredData.proposed_rate}% adequately compensates for the assessed credit risk.`
    }
  }
}

export async function translateToHindi(text: string): Promise<string> {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a professional translator. Translate financial documents from English to Hindi while maintaining formal tone and technical accuracy.'
        },
        {
          role: 'user',
          content: `Translate the following text to Hindi:\n\n${text}`
        }
      ],
      model: GROQ_MODEL,
      temperature: 0.2,
      max_tokens: 2000,
    })

    return completion.choices[0]?.message?.content || text
  } catch (error) {
    console.error('Translation error:', error)
    return text
  }
}
