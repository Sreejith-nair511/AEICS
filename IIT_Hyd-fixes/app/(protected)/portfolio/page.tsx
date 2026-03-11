'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  TrendingUp, TrendingDown, AlertTriangle, Building2,
  DollarSign, Activity, Shield, Download, Filter
} from 'lucide-react'
import {
  borrowers, portfolioMetrics, industryExposure,
  riskRatingDistribution, portfolioTrend,
  getRiskColor, getPDCategory, calculateExpectedLoss
} from '@/lib/data'
import { formatIndianCurrency } from '@/lib/indian-format'

const RATING_COLORS: Record<string, string> = {
  AAA: '#10b981', AA: '#14b8a6', A: '#06b6d4',
  BBB: '#f59e0b', BB: '#f97316', B: '#ef4444',
}

const PIE_COLORS = ['#06b6d4', '#14b8a6', '#f59e0b', '#8b5cf6', '#f97316', '#ef4444']

export default function PortfolioPage() {
  const [sortBy, setSortBy] = useState<'exposure' | 'pd' | 'rating'>('exposure')

  const sorted = [...borrowers].sort((a, b) => {
    if (sortBy === 'exposure') return b.exposure - a.exposure
    if (sortBy === 'pd')       return b.pd - a.pd
    return a.riskRating.localeCompare(b.riskRating)
  })

  const totalExposure = borrowers.reduce((s, b) => s + b.exposure, 0)
  const weightedPD    = borrowers.reduce((s, b) => s + b.pd * b.exposure, 0) / totalExposure
  const totalEL       = borrowers.reduce((s, b) => s + calculateExpectedLoss(b.exposure, b.pd), 0)
  const utilisation   = (totalExposure / borrowers.reduce((s, b) => s + b.limit, 0)) * 100

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Portfolio View</h1>
          <p className="text-sm text-muted-foreground mt-1">Comprehensive portfolio management and analysis</p>
        </div>
        <Button variant="outline" size="sm">
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Exposure',
            value: `₹${totalExposure.toFixed(1)}M`,
            sub: `${borrowers.length} active borrowers`,
            icon: <DollarSign className="w-5 h-5 text-blue-500" />,
            bg: 'bg-blue-500/10',
          },
          {
            label: 'Weighted Avg PD',
            value: `${weightedPD.toFixed(2)}%`,
            sub: getPDCategory(weightedPD) + ' risk',
            icon: <Activity className="w-5 h-5 text-amber-500" />,
            bg: 'bg-amber-500/10',
          },
          {
            label: 'Expected Loss',
            value: `₹${totalEL.toFixed(2)}M`,
            sub: `${((totalEL / totalExposure) * 100).toFixed(2)}% of portfolio`,
            icon: <AlertTriangle className="w-5 h-5 text-rose-500" />,
            bg: 'bg-rose-500/10',
          },
          {
            label: 'Limit Utilisation',
            value: `${utilisation.toFixed(1)}%`,
            sub: 'of approved limits',
            icon: <Shield className="w-5 h-5 text-emerald-500" />,
            bg: 'bg-emerald-500/10',
          },
        ].map(({ label, value, sub, icon, bg }) => (
          <Card key={label} className="bg-card border border-border p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 ${bg} rounded-lg`}>{icon}</div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest">{label}</p>
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{sub}</p>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Exposure trend */}
        <Card className="lg:col-span-2 bg-card border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Portfolio Exposure Trend (₹M)
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={portfolioTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Line type="monotone" dataKey="exposure" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3 }} name="Exposure (₹M)" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Industry breakdown */}
        <Card className="bg-card border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Industry Exposure
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={industryExposure} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} strokeWidth={0}>
                {industryExposure.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number) => [`₹${v.toFixed(1)}M`]}
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {industryExposure.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <span className="font-mono">₹{item.value.toFixed(1)}M</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Rating distribution bar */}
      <Card className="bg-card border border-border p-6">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
          Rating Distribution
        </h3>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={riskRatingDistribution} barSize={32}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="rating" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
            <Tooltip
              contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
            />
            <Bar dataKey="count" name="Borrowers" radius={[4, 4, 0, 0]}>
              {riskRatingDistribution.map((entry) => (
                <Cell key={entry.rating} fill={RATING_COLORS[entry.rating] || '#64748b'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Borrower table */}
      <Card className="bg-card border border-border p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Borrower Positions
          </h3>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Sort by:</span>
            {(['exposure', 'pd', 'rating'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => setSortBy(opt)}
                className={`text-xs px-2 py-1 rounded transition-colors ${
                  sortBy === opt
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Company', 'Industry', 'Rating', 'PD', 'Exposure', 'Limit', 'Utilisation', 'EL', 'Status'].map((h) => (
                  <th key={h} className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide py-2 pr-4 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map((b) => {
                const util = (b.exposure / b.limit) * 100
                const el   = calculateExpectedLoss(b.exposure, b.pd)
                return (
                  <tr key={b.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded bg-secondary flex items-center justify-center shrink-0">
                          <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        </div>
                        <span className="font-medium whitespace-nowrap">{b.companyName}</span>
                        {b.litigation && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" title="Active litigation" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground whitespace-nowrap">{b.industry}</td>
                    <td className="py-3 pr-4">
                      <Badge
                        variant="outline"
                        className="font-mono text-xs"
                        style={{ borderColor: RATING_COLORS[b.riskRating], color: RATING_COLORS[b.riskRating] }}
                      >
                        {b.riskRating}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 font-mono">
                      <span className={b.pd >= 4 ? 'text-rose-500' : b.pd >= 2.5 ? 'text-amber-500' : 'text-emerald-500'}>
                        {b.pd.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono whitespace-nowrap">₹{b.exposure.toFixed(1)}M</td>
                    <td className="py-3 pr-4 font-mono whitespace-nowrap text-muted-foreground">₹{b.limit.toFixed(1)}M</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${util >= 90 ? 'bg-rose-500' : util >= 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(util, 100)}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs">{util.toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono whitespace-nowrap text-rose-400">₹{el.toFixed(2)}M</td>
                    <td className="py-3">
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          b.newsScore > 30  ? 'border-emerald-500 text-emerald-500' :
                          b.newsScore < -10 ? 'border-rose-500 text-rose-500'       :
                                              'border-amber-500 text-amber-500'
                        }`}
                      >
                        {b.newsScore > 30 ? 'Positive' : b.newsScore < -10 ? 'Watch' : 'Neutral'}
                      </Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Footer totals */}
        <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-6 text-xs text-muted-foreground">
          <span>Total Exposure: <span className="font-mono text-foreground">₹{totalExposure.toFixed(1)}M</span></span>
          <span>Total EL: <span className="font-mono text-rose-400">₹{totalEL.toFixed(2)}M</span></span>
          <span>Weighted PD: <span className="font-mono text-foreground">{weightedPD.toFixed(2)}%</span></span>
          <span>Limit Utilisation: <span className="font-mono text-foreground">{utilisation.toFixed(1)}%</span></span>
        </div>
      </Card>
    </div>
  )
}
