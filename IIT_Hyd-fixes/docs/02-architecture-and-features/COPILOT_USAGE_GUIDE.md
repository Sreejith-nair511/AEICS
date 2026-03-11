# AI Underwriting Copilot - Usage Guide

## Overview

The AI Underwriting Copilot is a Groq-powered assistant that helps underwriters make informed credit decisions. It provides analysis, explanations, and suggestions based on structured borrower data.

## Accessing the Copilot

1. Navigate to any borrower detail page
2. Look for the "AI Copilot" button (typically in the top right)
3. Click to open the sliding panel

## Features

### 1. Quick Actions

When you first open the Copilot, you'll see 4 quick action buttons:

#### Explain Risk Drivers
- Analyzes SHAP values from the risk model
- Explains which factors contribute most to the PD
- Provides context on why certain metrics matter

**Example Output:**
```
The key risk drivers for TechVenture Corp are:

1. Leverage Ratio (8.5): The company's debt-to-EBITDA ratio of 1.34x 
   contributes significantly to credit risk. While manageable, this 
   indicates moderate leverage.

2. Debt/Equity (7.2): With a debt-to-equity ratio of 0.43x, the company 
   maintains conservative capital structure, which is a positive indicator.

3. DSCR (0.0): The DSCR of 9.32x demonstrates exceptional debt servicing 
   capability, significantly reducing default risk.
```

#### Suggest Covenants
- Generates covenant recommendations based on risk profile
- Tailored to borrower's financial metrics
- Includes monitoring frequency

**Example Output:**
```
SUGGESTED COVENANTS:

1. Maintain minimum DSCR of 1.5x (Current: 9.32x)
2. Maximum Debt/Equity ratio of 2.0x (Current: 0.43x)
3. Minimum Net Worth of ₹252.0Cr
4. Quarterly financial reporting
5. Standard collateral coverage of 1.25x
6. Audited financials within 90 days of FY end
7. No material litigation without disclosure
8. No change in management without prior approval
```

#### Committee Notes
- Generates formal credit committee memorandum
- Includes executive summary, financial highlights, risk assessment
- Provides recommendation (Approve/Conditional/Decline)

**Example Output:**
```
CREDIT COMMITTEE MEMORANDUM

Borrower: TechVenture Corp
Industry: Technology
Date: 25/12/2024

EXECUTIVE SUMMARY:
TechVenture Corp is a Technology company seeking credit facilities. 
Based on comprehensive financial analysis and risk assessment, the 
borrower has been assigned a risk rating of AA with a PD of 1.2%.

FINANCIAL HIGHLIGHTS:
- Revenue: ₹325Cr with EBITDA margin of 27.5%
- Debt/Equity: 0.43x
- DSCR: 9.32x
- Cash Flow: ₹75Cr

RISK ASSESSMENT:
- Probability of Default: 1.2%
- Expected Loss: ₹0.23Cr
- Risk Rating: AA

RECOMMENDATION:
RECOMMEND APPROVAL

Proposed Limit: ₹48.8Cr
Proposed Rate: 4.5%
```

#### Industry Comparison
- Compares borrower metrics vs industry benchmarks
- Shows PD, DSCR, and Debt/Equity comparisons
- Provides overall assessment

**Example Output:**
```
INDUSTRY BENCHMARK COMPARISON (Technology Sector)

PD Comparison:
- Borrower: 1.2%
- Industry Average: 2.8%
- Assessment: BETTER than industry average

DSCR Comparison:
- Borrower: 9.32x
- Industry Average: 2.10x
- Assessment: BETTER than industry average

Debt/Equity Comparison:
- Borrower: 0.43x
- Industry Average: 1.50x
- Assessment: BETTER than industry average

OVERALL ASSESSMENT:
TechVenture Corp demonstrates stronger credit metrics than industry peers.
```

### 2. Chat Interface

Ask natural language questions about the borrower:

**Example Questions:**

**Financial Analysis:**
- "What are the key financial strengths of this borrower?"
- "Explain the EBITDA margin trend"
- "Is the cash flow adequate for debt servicing?"
- "What's the debt burden relative to earnings?"

**Risk Assessment:**
- "Why is the PD at 1.2%?"
- "What would improve the risk rating?"
- "Are there any red flags in the financials?"
- "How does the expected loss compare to the limit?"

**Stress Testing:**
- "How would a 20% revenue decline affect the PD?"
- "What happens if interest rates increase by 300bps?"
- "Can the borrower survive a severe recession?"

**Covenant Design:**
- "What covenants should we include?"
- "Should we require monthly or quarterly reporting?"
- "What's an appropriate DSCR covenant level?"

**Decision Support:**
- "Should we approve this loan?"
- "What conditions should we attach?"
- "Is the proposed limit appropriate?"
- "What's the risk-adjusted return?"

### 3. Conversation Memory

The Copilot maintains conversation context:
- Remembers previous questions in the session
- Can reference earlier parts of the conversation
- Builds on previous analysis

**Example:**
```
You: "What are the key risk drivers?"
Copilot: [Explains leverage, debt/equity, DSCR]

You: "How does the leverage compare to industry?"
Copilot: [References previous explanation and adds industry comparison]
```

## Best Practices

### DO:
✅ Ask specific questions about the borrower
✅ Request explanations of risk metrics
✅ Use quick actions for standard outputs
✅ Ask for covenant suggestions
✅ Request industry comparisons
✅ Ask "what if" questions about stress scenarios

### DON'T:
❌ Ask the Copilot to make final decisions
❌ Request information not in the borrower data
❌ Ask about other borrowers
❌ Request external market data
❌ Ask for personal opinions
❌ Request creative writing

## Limitations

The Copilot:
- **Cannot approve or reject loans** - It provides analysis only
- **Cannot generate new financial metrics** - It only references provided data
- **Cannot access external data** - It works with borrower data only
- **Cannot make decisions** - Final decisions require human underwriters

## Technical Details

**Model:** Groq Llama 3.3 70B Versatile
**Temperature:** 0.3 (low for consistency)
**Max Tokens:** 1000
**Context:** Structured borrower data + conversation history (last 10 messages)

**Data Sources:**
- Borrower profile (company name, industry, jurisdiction)
- Latest financial metrics (revenue, EBITDA, debt, equity, etc.)
- Risk assessment (PD, LGD, EAD, risk rating, SHAP values)
- Stress test results (if available)
- Industry benchmarks

## Keyboard Shortcuts

- **Enter**: Send message
- **Shift + Enter**: New line in message
- **Esc**: Close copilot panel (when implemented)

## Privacy & Security

- All conversations are logged in audit trail
- User ID and role are recorded
- Borrower ID is tracked
- No sensitive data is sent to external services beyond Groq API
- Conversations are session-based (not persisted long-term)

## Troubleshooting

### Copilot not responding
- Check internet connection
- Verify Groq API key is configured
- Check browser console for errors
- Try refreshing the page

### Incorrect or vague responses
- Ask more specific questions
- Provide context in your question
- Use quick actions for standard outputs
- Rephrase your question

### Missing data in responses
- Ensure borrower has financial data
- Run underwriting assessment first
- Check that risk outputs exist
- Verify stress tests have been run (if asking about stress scenarios)

## Examples of Good Questions

### Risk Analysis
```
"Explain why the PD is 1.2% and what factors contribute most to this rating"
"What are the top 3 risk drivers based on SHAP values?"
"How does the DSCR of 9.32x affect the overall risk assessment?"
```

### Financial Health
```
"Assess the borrower's debt servicing capability"
"Is the EBITDA margin of 27.5% strong for the Technology sector?"
"What does the debt-to-equity ratio of 0.43x indicate?"
```

### Decision Support
```
"What covenants would you recommend for this risk profile?"
"Should we require enhanced monitoring given the PD level?"
"What's an appropriate credit limit based on the financials?"
```

### Comparative Analysis
```
"How does this borrower compare to Technology sector peers?"
"Is the PD better or worse than industry average?"
"What percentile is this borrower in terms of credit quality?"
```

## Integration with Workflow

The Copilot integrates with your underwriting workflow:

1. **Initial Review**: Use "Explain Risk Drivers" to understand the assessment
2. **Deep Dive**: Ask specific questions about concerning metrics
3. **Covenant Design**: Use "Suggest Covenants" as a starting point
4. **Committee Prep**: Use "Committee Notes" to draft memorandum
5. **Benchmarking**: Use "Industry Comparison" for context
6. **Final Decision**: Review all Copilot insights before approval

## Audit Trail

All Copilot interactions are logged:
- User ID
- Role
- Borrower ID
- Action type (chat, covenants, committee_notes, benchmarks)
- Query (first 100 characters)
- Timestamp

View audit logs in Settings → Audit Logs

---

**Remember:** The Copilot is an assistant, not a decision-maker. Always apply professional judgment and follow your institution's credit policies.
