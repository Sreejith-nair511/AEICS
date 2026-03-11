'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, FileText } from 'lucide-react'
import { borrowers } from '@/lib/data'
import { formatIndianCurrency } from '@/lib/indian-format'

export default function CAMReportsPage() {
  return (
    <div className="p-6 md:p-8 space-y-5">
      <div className="space-y-2">
        <h1>CAM Reports</h1>
        <p className="text-xs text-muted-foreground uppercase tracking-widest">
          Credit Analysis Memoranda - Premium Executive Styling
        </p>
        <p className="institutional-footer text-xs text-muted-foreground">
          <span>Jurisdiction: India | Regulatory Context: RBI NBFC Guidelines</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
        {borrowers.map((borrower) => (
          <Card
            key={borrower.id}
            className="bg-card border border-border p-5 hover:border-accent/40 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <FileText className="w-5 h-5 text-accent opacity-60" />
            </div>
            <h3 className="font-serif font-semibold text-foreground text-base mb-1">
              {borrower.companyName}
            </h3>
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-4">{borrower.industry}</p>

            <div className="space-y-2 mb-5 border-t border-border pt-3">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Exposure</span>
                <span className="text-foreground font-semibold font-mono">{formatIndianCurrency(borrower.exposure * 1000000)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Rating</span>
                <span className="text-foreground font-medium">{borrower.riskRating}</span>
              </div>
            </div>

            <Button variant="outline" className="w-full gap-2 h-8 text-xs">
              <Download className="w-3 h-3" />
              Generate CAM
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
