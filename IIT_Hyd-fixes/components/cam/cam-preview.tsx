'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface CAMData {
  metadata: {
    company_name: string
    generated_at: string
    model_version: string
    jurisdiction: string
  }
  executive_summary: {
    company: string
    industry: string
    risk_rating: string
    pd: number
    recommended_limit: number
    proposed_rate: number
    key_strengths: string[]
    key_concerns: string[]
  }
  financial_analysis: {
    revenue: number
    ebitda: number
    ebitda_margin: number
    total_debt: number
    equity: number
    debt_equity_ratio: number
    dscr: number
    leverage: number
    assessment: string
  }
  risk_assessment: {
    probability_of_default: number
    loss_given_default: number
    exposure_at_default: number
    expected_loss: number
    risk_rating: string
    rating_rationale: string
    key_risk_drivers: Record<string, number>
  }
  facility_structure: {
    facility_type: string
    proposed_limit: number
    tenor: string
    interest_rate: number
    security: string
    collateral_coverage: string
    repayment: string
  }
  recommendation: {
    decision: string
    rationale: string
    proposed_limit: number
    proposed_rate: number
    conditions: string[]
  }
  covenants: Array<{
    type: string
    covenant: string
    threshold: string
    frequency: string
  }>
}

interface CAMPreviewProps {
  data: CAMData
}

export function CAMPreview({ data }: CAMPreviewProps) {
  const getDecisionColor = (decision: string) => {
    if (decision === 'APPROVE') return 'text-accent'
    if (decision.includes('CONDITIONAL')) return 'text-yellow-600'
    return 'text-destructive'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-card border border-border p-8">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-serif">Credit Appraisal Memorandum</h1>
          <div className="text-sm text-muted-foreground space-y-1">
            <div>{data.metadata.company_name}</div>
            <div>Generated: {new Date(data.metadata.generated_at).toLocaleString()}</div>
            <div>Model: {data.metadata.model_version} • Jurisdiction: {data.metadata.jurisdiction}</div>
          </div>
        </div>
      </Card>

      {/* Executive Summary */}
      <Card className="bg-card border border-border p-6">
        <h2 className="text-lg font-serif mb-4">Executive Summary</h2>
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Company</div>
            <div className="text-sm font-medium">{data.executive_summary.company}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Industry</div>
            <div className="text-sm font-medium">{data.executive_summary.industry}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Risk Rating</div>
            <Badge variant="outline" className="font-mono">{data.executive_summary.risk_rating}</Badge>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">PD</div>
            <div className="text-sm font-mono tabular-nums">{data.executive_summary.pd.toFixed(2)}%</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Recommended Limit</div>
            <div className="text-sm font-mono tabular-nums">₹{data.executive_summary.recommended_limit.toFixed(1)}Cr</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Proposed Rate</div>
            <div className="text-sm font-mono tabular-nums">{data.executive_summary.proposed_rate.toFixed(2)}%</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Key Strengths</div>
            <ul className="text-sm space-y-1 list-disc list-inside">
              {data.executive_summary.key_strengths.map((strength, i) => (
                <li key={i} className="text-foreground/90">{strength}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Key Concerns</div>
            <ul className="text-sm space-y-1 list-disc list-inside">
              {data.executive_summary.key_concerns.map((concern, i) => (
                <li key={i} className="text-foreground/90">{concern}</li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* Financial Analysis */}
      <Card className="bg-card border border-border p-6">
        <h2 className="text-lg font-serif mb-4">Financial Analysis</h2>
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="bg-secondary/20 p-4 rounded">
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Revenue</div>
            <div className="text-lg font-mono tabular-nums">₹{data.financial_analysis.revenue.toFixed(1)}Cr</div>
          </div>
          <div className="bg-secondary/20 p-4 rounded">
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">EBITDA</div>
            <div className="text-lg font-mono tabular-nums">₹{data.financial_analysis.ebitda.toFixed(1)}Cr</div>
          </div>
          <div className="bg-secondary/20 p-4 rounded">
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">EBITDA Margin</div>
            <div className="text-lg font-mono tabular-nums">{data.financial_analysis.ebitda_margin.toFixed(1)}%</div>
          </div>
          <div className="bg-secondary/20 p-4 rounded">
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">DSCR</div>
            <div className="text-lg font-mono tabular-nums">{data.financial_analysis.dscr.toFixed(2)}x</div>
          </div>
        </div>
        <p className="text-sm text-foreground/90">{data.financial_analysis.assessment}</p>
      </Card>

      {/* Risk Assessment */}
      <Card className="bg-card border border-border p-6">
        <h2 className="text-lg font-serif mb-4">Risk Assessment</h2>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">PD</div>
            <div className="text-xl font-mono tabular-nums">{data.risk_assessment.probability_of_default.toFixed(2)}%</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">LGD</div>
            <div className="text-xl font-mono tabular-nums">{data.risk_assessment.loss_given_default.toFixed(2)}%</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Expected Loss</div>
            <div className="text-xl font-mono tabular-nums">₹{data.risk_assessment.expected_loss.toFixed(2)}Cr</div>
          </div>
        </div>
        <p className="text-sm text-foreground/90 mb-4">{data.risk_assessment.rating_rationale}</p>
        
        {/* Risk Drivers */}
        <div className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Key Risk Drivers</div>
        <div className="space-y-2">
          {Object.entries(data.risk_assessment.key_risk_drivers).map(([driver, value]) => (
            <div key={driver} className="flex items-center gap-3">
              <div className="text-sm w-32">{driver}</div>
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-accent" 
                  style={{ width: `${Math.min((value / 20) * 100, 100)}%` }}
                />
              </div>
              <div className="text-sm font-mono tabular-nums w-16 text-right">{value.toFixed(1)}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Facility Structure */}
      <Card className="bg-card border border-border p-6">
        <h2 className="text-lg font-serif mb-4">Facility Structure</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Facility Type:</span>
            <span className="font-medium">{data.facility_structure.facility_type}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Proposed Limit:</span>
            <span className="font-mono tabular-nums">₹{data.facility_structure.proposed_limit.toFixed(1)}Cr</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tenor:</span>
            <span className="font-medium">{data.facility_structure.tenor}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Interest Rate:</span>
            <span className="font-mono tabular-nums">{data.facility_structure.interest_rate.toFixed(2)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Security:</span>
            <span className="font-medium">{data.facility_structure.security}</span>
          </div>
        </div>
      </Card>

      {/* Recommendation */}
      <Card className="bg-card border border-border p-6">
        <h2 className="text-lg font-serif mb-4">Recommendation</h2>
        <div className={`text-2xl font-semibold mb-2 ${getDecisionColor(data.recommendation.decision)}`}>
          {data.recommendation.decision}
        </div>
        <p className="text-sm text-foreground/90 mb-4">{data.recommendation.rationale}</p>
        
        <div className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Conditions</div>
        <ul className="text-sm space-y-1 list-disc list-inside">
          {data.recommendation.conditions.map((condition, i) => (
            <li key={i} className="text-foreground/90">{condition}</li>
          ))}
        </ul>
      </Card>

      {/* Covenants */}
      <Card className="bg-card border border-border p-6">
        <h2 className="text-lg font-serif mb-4">Covenants</h2>
        <div className="space-y-3">
          {data.covenants.map((covenant, i) => (
            <div key={i} className="flex items-start gap-4 text-sm border-b border-border pb-3 last:border-0">
              <Badge variant="outline" className="text-xs">{covenant.type}</Badge>
              <div className="flex-1">
                <div className="font-medium">{covenant.covenant}</div>
                <div className="text-muted-foreground text-xs mt-1">
                  Threshold: {covenant.threshold} • {covenant.frequency}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
