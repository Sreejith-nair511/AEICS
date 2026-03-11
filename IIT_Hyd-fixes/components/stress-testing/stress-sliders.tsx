'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'

interface StressTestInputs {
  revenueShock: number
  marginShock: number
  interestShock: number
}

interface StressTestResults {
  stressedPD: number
  stressedLimit: number
  stressedEL: number
  stressedDSCR: number
}

interface StressSlidersProps {
  onRunStressTest: (inputs: StressTestInputs) => void
  results?: StressTestResults
  isLoading?: boolean
}

export function StressSliders({ onRunStressTest, results, isLoading }: StressSlidersProps) {
  const [revenueShock, setRevenueShock] = useState(0)
  const [marginShock, setMarginShock] = useState(0)
  const [interestShock, setInterestShock] = useState(0)

  const handleRunTest = () => {
    onRunStressTest({
      revenueShock,
      marginShock,
      interestShock
    })
  }

  const handlePreset = (preset: 'mild' | 'severe' | 'crisis') => {
    const presets = {
      mild: { revenue: -10, margin: -2, interest: 100 },
      severe: { revenue: -25, margin: -5, interest: 200 },
      crisis: { revenue: -35, margin: -8, interest: 300 }
    }
    const p = presets[preset]
    setRevenueShock(p.revenue)
    setMarginShock(p.margin)
    setInterestShock(p.interest)
  }

  return (
    <div className="space-y-6">
      <Card className="bg-card border border-border p-6">
        <h3 className="text-sm font-semibold text-foreground mb-6 uppercase tracking-widest">
          Stress Test Parameters
        </h3>

        {/* Revenue Shock */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <label className="text-xs text-muted-foreground uppercase tracking-widest">
              Revenue Shock
            </label>
            <span className="text-sm font-mono text-foreground tabular-nums">
              {revenueShock > 0 ? '+' : ''}{revenueShock}%
            </span>
          </div>
          <Slider
            value={[revenueShock]}
            onValueChange={(v) => setRevenueShock(v[0])}
            min={-50}
            max={20}
            step={1}
            className="w-full"
          />
        </div>

        {/* Margin Shock */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <label className="text-xs text-muted-foreground uppercase tracking-widest">
              EBITDA Margin Shock (pp)
            </label>
            <span className="text-sm font-mono text-foreground tabular-nums">
              {marginShock > 0 ? '+' : ''}{marginShock}pp
            </span>
          </div>
          <Slider
            value={[marginShock]}
            onValueChange={(v) => setMarginShock(v[0])}
            min={-15}
            max={5}
            step={0.5}
            className="w-full"
          />
        </div>

        {/* Interest Rate Shock */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <label className="text-xs text-muted-foreground uppercase tracking-widest">
              Interest Rate Shock (bps)
            </label>
            <span className="text-sm font-mono text-foreground tabular-nums">
              +{interestShock}bps
            </span>
          </div>
          <Slider
            value={[interestShock]}
            onValueChange={(v) => setInterestShock(v[0])}
            min={0}
            max={500}
            step={25}
            className="w-full"
          />
        </div>

        {/* Preset Buttons */}
        <div className="flex gap-2 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePreset('mild')}
            className="text-xs"
          >
            Mild Recession
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePreset('severe')}
            className="text-xs"
          >
            Severe Recession
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePreset('crisis')}
            className="text-xs"
          >
            Industry Crisis
          </Button>
        </div>

        {/* Run Button */}
        <Button
          onClick={handleRunTest}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? 'Running...' : 'Run Stress Test'}
        </Button>
      </Card>

      {/* Results */}
      {results && (
        <Card className="bg-card border border-border p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-widest">
            Stressed Metrics
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                Stressed PD
              </div>
              <div className="text-2xl font-mono text-destructive tabular-nums">
                {results.stressedPD.toFixed(2)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                Stressed Limit
              </div>
              <div className="text-2xl font-mono text-foreground tabular-nums">
                ₹{results.stressedLimit.toFixed(1)}Cr
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                Stressed EL
              </div>
              <div className="text-2xl font-mono text-destructive tabular-nums">
                ₹{results.stressedEL.toFixed(2)}Cr
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                Stressed DSCR
              </div>
              <div className="text-2xl font-mono text-foreground tabular-nums">
                {results.stressedDSCR.toFixed(2)}x
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
