'use client'

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

interface PDGaugeProps {
  pd: number // 0-100
}

export function PDGauge({ pd }: PDGaugeProps) {
  const data = [
    { name: 'PD', value: pd },
    { name: 'Safe', value: 100 - pd },
  ]

  // Color based on PD level
  let color = '#10b981' // Green
  if (pd > 2) color = '#14b8a6' // Teal
  if (pd > 3) color = '#06b6d4' // Cyan
  if (pd > 4) color = '#f59e0b' // Amber
  if (pd > 5) color = '#ef4444' // Red

  return (
    <div className="flex flex-col items-center gap-4">
      <div style={{ width: '100%', height: '120px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius={40}
              outerRadius={60}
              paddingAngle={2}
              dataKey="value"
              isAnimationActive={false}
            >
              <Cell fill={color} />
              <Cell fill="#1f2937" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="text-center">
        <div className="text-3xl font-bold" style={{ color }}>
          {pd.toFixed(2)}%
        </div>
        <div className="text-xs text-muted-foreground">Probability of Default</div>
      </div>
    </div>
  )
}
