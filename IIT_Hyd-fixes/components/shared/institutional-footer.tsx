'use client'

interface InstitutionalFooterProps {
  portfolioExposure?: string
  weightedPD?: string
  expectedLoss?: string
  dataRefreshMinutes?: number
  modelVersion?: string
  jurisdiction?: string
  regulatory?: string
}

export function InstitutionalFooter({
  portfolioExposure = '₹302 Cr',
  weightedPD = '2.3%',
  expectedLoss = '₹6.8 Cr',
  dataRefreshMinutes = 9,
  modelVersion = 'RBI NBFC Risk Model v2.1',
  jurisdiction = 'India',
  regulatory = 'RBI NBFC Guidelines'
}: InstitutionalFooterProps) {
  return (
    <div className="text-xs text-muted-foreground space-y-2 border-t border-border pt-3">
      <div className="flex items-center justify-between">
        <span>Portfolio Exposure: {portfolioExposure} | Weighted PD: {weightedPD} | EL: {expectedLoss}</span>
        <span className="text-muted-foreground/60">Data refreshed {dataRefreshMinutes} min ago</span>
      </div>
      <div className="flex items-center justify-between">
        <span>{modelVersion}</span>
        <span className="text-muted-foreground/60">Basel-aligned Expected Loss Framework</span>
      </div>
      <div className="text-muted-foreground/60">
        Jurisdiction: {jurisdiction} | {regulatory}
      </div>
    </div>
  )
}
