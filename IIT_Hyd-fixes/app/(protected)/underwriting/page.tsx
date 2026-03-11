'use client'

import { Card } from '@/components/ui/card'

export default function UnderwritingPage() {
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">New Underwriting</h1>
        <p className="text-muted-foreground mt-2">
          Start a new credit analysis and underwriting workflow
        </p>
      </div>

      <Card className="bg-card border border-border p-12 text-center">
        <p className="text-muted-foreground text-lg">
          New underwriting workflow coming soon
        </p>
      </Card>
    </div>
  )
}
