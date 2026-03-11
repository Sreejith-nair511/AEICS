'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { KPICard } from '@/components/dashboard/kpi-card'
import { InstitutionalFooter } from '@/components/shared/institutional-footer'
import { RiskHeatmap } from '@/components/dashboard/risk-heatmap'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { TrendingUp, Loader2 } from 'lucide-react'
import { formatIndianCurrency } from '@/lib/indian-format'

const COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#f59e0b', '#f97316', '#8b5cf6']

interface PortfolioMetrics {
  totalExposure: number
  weightedPD: number
  expectedLoss: number
  capitalUtilization: number
  borrowerCount: number
  industryExposure: Array<{ name: string; value: number; exposure: number }>
  riskRatingDistribution: Array<{ rating: string; count: number }>
  portfolioTrend: Array<{ month: string; exposure: number; pd: number }>
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState<PortfolioMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMetrics() {
      try {
        const response = await fetch('/api/portfolio/metrics')
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          console.error('API Error:', response.status, errorData)
          throw new Error(errorData.error || 'Failed to fetch')
        }
        const data = await response.json()
        setMetrics(data)
      } catch (err: any) {
        console.error('Error fetching metrics:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !metrics) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center max-w-md">
          <p className="text-destructive mb-2">Failed to load data</p>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline" size="sm">
            Reload
          </Button>
        </div>
      </div>
    )
  }

  const sparklineData = metrics.portfolioTrend.map((d) => ({ value: d.exposure }))

  return (
    <div className="p-6 md:p-8 space-y-5">
      <div className="space-y-2">
        <h1>Portfolio Overview</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KPICard
          title="Portfolio Exposure"
          value={formatIndianCurrency(metrics.totalExposure)}
          change={3.8}
          trend="up"
          sparklineData={sparklineData}
          icon={<TrendingUp className="w-6 h-6" />}
        />
        <KPICard
          title="Weighted PD"
          value={`${metrics.weightedPD.toFixed(2)}%`}
          change={-0.3}
          trend="down"
        />
        <KPICard
          title="Expected Loss"
          value={formatIndianCurrency(metrics.expectedLoss)}
          change={1.2}
          trend="up"
        />
        <KPICard
          title="Capital Utilization"
          value={`${metrics.capitalUtilization.toFixed(1)}%`}
          change={0.8}
          trend="up"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <RiskHeatmap />

        <Card className="bg-card border border-border p-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-2 mb-3">Industry Exposure</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={metrics.industryExposure}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, exposure }: any) => `${name}: ${(exposure * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="exposure"
              >
                {metrics.industryExposure.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                }}
                formatter={(value: number) => `${(value * 100).toFixed(1)}%`}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="bg-card border border-border p-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-2 mb-3">Risk Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={metrics.riskRatingDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
              <XAxis dataKey="rating" stroke="var(--muted-foreground)" tick={{ fontSize: 12 }} />
              <YAxis stroke="var(--muted-foreground)" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="bg-card border border-border p-4">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-2 mb-3">6M Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={metrics.portfolioTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" tick={{ fontSize: 12 }} />
              <YAxis stroke="var(--muted-foreground)" yAxisId="left" tick={{ fontSize: 12 }} />
              <YAxis stroke="var(--muted-foreground)" yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="exposure"
                stroke="var(--chart-1)"
                name="Exposure"
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="pd"
                stroke="var(--chart-2)"
                name="PD"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <InstitutionalFooter
        portfolioExposure={formatIndianCurrency(metrics.totalExposure)}
        weightedPD={`${metrics.weightedPD.toFixed(2)}%`}
        expectedLoss={formatIndianCurrency(metrics.expectedLoss)}
        dataRefreshMinutes={9}
        modelVersion="RBI NBFC Risk Model v2.1"
        jurisdiction="India"
        regulatory="RBI NBFC Guidelines"
      />
    </div>
  )
}
