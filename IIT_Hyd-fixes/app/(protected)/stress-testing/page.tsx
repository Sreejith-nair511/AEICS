'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { borrowers, portfolioMetrics, getRiskColor } from '@/lib/data'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { AlertCircle, TrendingDown, RefreshCw } from 'lucide-react'

export default function StressTestingPage() {
  const [revenueDrop, setRevenueDrop] = useState(0)
  const [ebitdaDrop, setEbitdaDrop] = useState(0)
  const [rateShock, setRateShock] = useState(0)

  // Calculate stressed metrics
  const stressedBorrowers = borrowers.map((b) => {
    // Simulate PD changes based on stress factors
    let pdMultiplier = 1.0
    pdMultiplier += (revenueDrop / 100) * 0.3 // Revenue drop impacts PD
    pdMultiplier += (ebitdaDrop / 100) * 0.4 // EBITDA drop impacts PD more
    pdMultiplier += (rateShock / 100) * 0.2 // Rate shock impacts PD

    const newPd = Math.min(b.pd * pdMultiplier, 100)

    // Determine new risk rating
    let newRating: typeof b.riskRating = b.riskRating
    if (newPd > 5) newRating = 'BB'
    else if (newPd > 3.5) newRating = 'BBB'
    else if (newPd > 2) newRating = 'A'
    else if (newPd > 1) newRating = 'AA'
    else newRating = 'AAA'

    return {
      ...b,
      stressedPd: newPd,
      stressedRating: newRating,
      pdChange: newPd - b.pd,
    }
  })

  const stressedPortfolioMetrics = {
    weightedPd: (
      stressedBorrowers.reduce((sum, b) => sum + b.stressedPd, 0) / stressedBorrowers.length
    ).toFixed(2),
    expectedLoss: (
      stressedBorrowers.reduce((sum, b) => sum + (b.exposure * b.stressedPd * 0.4) / 100, 0)
    ).toFixed(2),
  }

  const impactData = stressedBorrowers.map((b) => ({
    company: b.companyName.substring(0, 12),
    originalPd: b.pd,
    stressedPd: b.stressedPd,
  }))

  const handleReset = () => {
    setRevenueDrop(0)
    setEbitdaDrop(0)
    setRateShock(0)
  }

  const maxStress =
    Math.abs(revenueDrop) > 20 || Math.abs(ebitdaDrop) > 20 || Math.abs(rateShock) > 100

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Stress Testing</h1>
        <p className="text-muted-foreground mt-2">
          Simulate portfolio performance under adverse market conditions
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls (Left) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border border-border p-8">
            <h2 className="text-xl font-semibold text-foreground mb-8">Stress Parameters</h2>

            {/* Revenue Drop Slider */}
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-foreground">
                  Revenue Drop
                </label>
                <span className="text-2xl font-bold text-accent">
                  {revenueDrop.toFixed(1)}%
                </span>
              </div>
              <Slider
                value={[revenueDrop]}
                onValueChange={(v) => setRevenueDrop(v[0])}
                min={0}
                max={50}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">Impact: Reduces cash flow and debt servicing capacity</p>
            </div>

            {/* EBITDA Drop Slider */}
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-foreground">
                  EBITDA Margin Compression
                </label>
                <span className="text-2xl font-bold text-accent">
                  {ebitdaDrop.toFixed(1)}%
                </span>
              </div>
              <Slider
                value={[ebitdaDrop]}
                onValueChange={(v) => setEbitdaDrop(v[0])}
                min={0}
                max={50}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">Impact: Reduces profitability and covenant cushions</p>
            </div>

            {/* Interest Rate Shock Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-foreground">
                  Interest Rate Shock
                </label>
                <span className="text-2xl font-bold text-accent">
                  +{rateShock.toFixed(1)}%
                </span>
              </div>
              <Slider
                value={[rateShock]}
                onValueChange={(v) => setRateShock(v[0])}
                min={0}
                max={300}
                step={10}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">Impact: Increases interest expense and debt service costs</p>
            </div>

            {/* Alert */}
            {maxStress && (
              <div className="mt-8 p-4 bg-red-500/10 border border-red-500/30 rounded-md flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-500">Severe Stress Scenario</p>
                  <p className="text-xs text-red-500/80 mt-1">
                    Portfolio would face significant rating downgrades
                  </p>
                </div>
              </div>
            )}

            {/* Reset Button */}
            <Button
              variant="outline"
              onClick={handleReset}
              className="w-full mt-8 gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Scenario
            </Button>
          </Card>
        </div>

        {/* Results (Right) */}
        <div className="space-y-6">
          {/* Weighted PD */}
          <Card className="bg-card border border-border p-6">
            <p className="text-sm text-muted-foreground">Stressed Weighted PD</p>
            <div className="mt-3">
              <div className="text-4xl font-bold text-foreground">
                {stressedPortfolioMetrics.weightedPd}%
              </div>
              <div className="flex items-center gap-2 mt-2">
                <TrendingDown className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-500">
                  +{(parseFloat(stressedPortfolioMetrics.weightedPd) - portfolioMetrics.weightedPD).toFixed(2)}%
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              vs {portfolioMetrics.weightedPD.toFixed(2)}% baseline
            </p>
          </Card>

          {/* Expected Loss */}
          <Card className="bg-card border border-border p-6">
            <p className="text-sm text-muted-foreground">Stressed Expected Loss</p>
            <div className="mt-3">
              <div className="text-4xl font-bold text-foreground">
                ${stressedPortfolioMetrics.expectedLoss}M
              </div>
              <div className="flex items-center gap-2 mt-2">
                <TrendingDown className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-500">
                  +${(parseFloat(stressedPortfolioMetrics.expectedLoss) - portfolioMetrics.expectedLoss).toFixed(2)}M
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              vs ${portfolioMetrics.expectedLoss.toFixed(2)}M baseline
            </p>
          </Card>

          {/* Rating Migrations */}
          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold text-foreground mb-4">Rating Changes</h3>
            <div className="space-y-2">
              {stressedBorrowers.map((b) => {
                const ratingChanged = b.riskRating !== b.stressedRating
                return (
                  ratingChanged && (
                    <div key={b.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <span className="text-xs text-muted-foreground truncate">
                        {b.companyName}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className="border-current"
                          style={{
                            borderColor: getRiskColor(b.riskRating),
                            color: getRiskColor(b.riskRating),
                          }}
                        >
                          {b.riskRating}
                        </Badge>
                        <span className="text-xs text-muted-foreground">→</span>
                        <Badge
                          variant="outline"
                          className="border-current"
                          style={{
                            borderColor: getRiskColor(b.stressedRating),
                            color: getRiskColor(b.stressedRating),
                          }}
                        >
                          {b.stressedRating}
                        </Badge>
                      </div>
                    </div>
                  )
                )
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Impact Chart */}
      <Card className="bg-card border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">PD Impact by Borrower</h3>
        <div style={{ width: '100%', height: '400px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={impactData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="company" stroke="#708090" fontSize={12} />
              <YAxis stroke="#708090" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#101418',
                  border: '1px solid #1f2937',
                }}
              />
              <Bar dataKey="originalPd" fill="#14b8a6" name="Baseline PD" radius={[4, 4, 0, 0]} />
              <Bar dataKey="stressedPd" fill="#ef4444" name="Stressed PD" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
