'use client'

import { Card } from '@/components/ui/card'

interface RiskCell {
  industry: string
  risk: number
}

const riskData: RiskCell[] = [
  { industry: 'Technology', risk: 1.2 },
  { industry: 'Healthcare', risk: 0.8 },
  { industry: 'Finance', risk: 2.1 },
  { industry: 'Manufacturing', risk: 1.8 },
  { industry: 'Retail', risk: 2.8 },
  { industry: 'Energy', risk: 1.5 },
  { industry: 'Telecom', risk: 1.3 },
  { industry: 'Real Estate', risk: 2.4 },
]

const getRiskColor = (risk: number) => {
  if (risk < 1.2) return '#0d5f52'
  if (risk < 1.8) return '#0d9f8a'
  if (risk < 2.2) return '#fbbf24'
  return '#dc2626'
}

export function RiskHeatmap() {
  return (
    <Card className="bg-card border border-border p-4 col-span-1 lg:col-span-2">
      <h2 className="table-header mb-4">Industry Risk Concentration</h2>
      <div className="grid grid-cols-4 gap-2">
        {riskData.map((cell) => (
          <div
            key={cell.industry}
            className="flex flex-col items-center gap-1.5 p-2 rounded border border-border"
            style={{
              backgroundColor: getRiskColor(cell.risk) + '15',
              borderColor: getRiskColor(cell.risk) + '40',
            }}
          >
            <div className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
              {cell.industry}
            </div>
            <div className="flex items-center gap-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getRiskColor(cell.risk) }}
              />
              <span className="text-xs font-mono text-foreground">{cell.risk.toFixed(1)}%</span>
            </div>
          </div>
        ))}
      </div>
      <div className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
        Weighted average PD by industry sector | Higher values indicate increased default probability
      </div>
    </Card>
  )
}
