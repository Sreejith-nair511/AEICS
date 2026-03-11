# AI Copilot - Quick Reference Card

## 🚀 Quick Actions (One Click)

| Action | What It Does | Use When |
|--------|-------------|----------|
| **Explain Risk Drivers** | Analyzes SHAP values and explains PD contributors | You need to understand why the PD is what it is |
| **Suggest Covenants** | Generates tailored covenant recommendations | Structuring the loan agreement |
| **Committee Notes** | Creates formal credit committee memorandum | Preparing for credit committee |
| **Industry Comparison** | Compares borrower vs sector benchmarks | Need context on relative performance |

## 💬 Sample Questions

### Financial Analysis
```
"What are the key financial strengths?"
"Is the EBITDA margin healthy for this sector?"
"Can the borrower service its debt comfortably?"
"What's the cash flow situation?"
```

### Risk Assessment
```
"Why is the PD at X%?"
"What would improve the risk rating?"
"Are there any red flags?"
"How does expected loss compare to the limit?"
```

### Stress Testing
```
"How would a 20% revenue decline affect PD?"
"What if interest rates rise by 300bps?"
"Can the borrower survive a severe recession?"
```

### Decision Support
```
"Should we approve this loan?"
"What conditions should we attach?"
"Is the proposed limit appropriate?"
"What covenants do you recommend?"
```

## ⚡ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **Enter** | Send message |
| **Shift + Enter** | New line |

## ✅ Best Practices

### DO:
- ✅ Ask specific questions about the borrower
- ✅ Request explanations of risk metrics
- ✅ Use quick actions for standard outputs
- ✅ Ask "what if" questions
- ✅ Request covenant suggestions

### DON'T:
- ❌ Ask Copilot to make final decisions
- ❌ Request info not in borrower data
- ❌ Ask about other borrowers
- ❌ Request external market data

## 🎯 What Copilot Knows

**Available Data:**
- ✅ Borrower profile (name, industry, jurisdiction)
- ✅ Financial metrics (revenue, EBITDA, debt, equity, etc.)
- ✅ Risk assessment (PD, LGD, EAD, risk rating)
- ✅ SHAP values (risk driver contributions)
- ✅ Stress test results (if run)
- ✅ Industry benchmarks

**Not Available:**
- ❌ External market data
- ❌ Other borrowers' data
- ❌ Historical trends (unless in data)
- ❌ Real-time news

## 🔒 Privacy & Security

- All conversations logged in audit trail
- User ID and role recorded
- Borrower ID tracked
- Session-based (not persisted long-term)

## 🛠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| Not responding | Check internet, verify Groq API key |
| Vague responses | Ask more specific questions |
| Missing data | Ensure borrower has financials & risk assessment |

## 📊 Technical Specs

- **Model**: Groq Llama 3.3 70B Versatile
- **Temperature**: 0.3 (consistent, factual)
- **Max Tokens**: 1000
- **Context**: Last 10 messages + borrower data

## 🎓 Remember

**The Copilot is an assistant, not a decision-maker.**

Final credit decisions require human underwriter approval and must follow your institution's credit policies.

---

**Quick Start**: Open borrower detail → Click "AI Copilot" → Try a quick action or ask a question
