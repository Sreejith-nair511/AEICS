'use client'

import { Card } from '@/components/ui/card'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'

interface KPICardProps {
  title: string
  value: string | number
  unit?: string
  change?: number
  trend?: 'up' | 'down'
  sparklineData?: Array<{ value: number }>
  icon?: React.ReactNode
}

export function KPICard({
  title,
  value,
  unit,
  change,
  trend,
  sparklineData,
  icon,
}: KPICardProps) {
  return (
    <Card className="bg-card border border-border px-4 py-3 flex flex-col gap-2 hover:border-accent/50 transition-all duration-150">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="label-micro">{title}</p>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="kpi-value">{value}</span>
            {unit && <span className="text-xs text-muted-foreground font-medium">{unit}</span>}
          </div>
        </div>
        {icon && <div className="text-accent opacity-35 flex-shrink-0">{icon}</div>}
      </div>

      {/* Sparkline and trend */}
      <div className="flex items-end justify-between gap-3">
        {sparklineData && sparklineData.length > 0 && (
          <div className="flex-1 h-10">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="var(--primary)"
                  dot={false}
                  strokeWidth={1.5}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Trend indicator */}
        {change !== undefined && (
          <div className="flex items-center gap-1 whitespace-nowrap text-xs flex-shrink-0">
            {trend === 'up' ? (
              <TrendingUp className="w-3 h-3 text-accent" />
            ) : (
              <TrendingDown className="w-3 h-3 text-destructive" />
            )}
            <span className={`font-semibold ${trend === 'up' ? 'text-accent' : 'text-destructive'}`}>
              {trend === 'up' ? '+' : ''}{change.toFixed(1)}%
            </span>
          </div>
        )}
      </div>
    </Card>
  )
}
