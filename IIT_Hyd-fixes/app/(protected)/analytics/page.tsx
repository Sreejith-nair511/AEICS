'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ScatterChart, Scatter, ZAxis, Legend
} from 'recharts'
import { AlertTriangle, TrendingUp, TrendingDown, Activity, Shield, Info } from 'lucide-react'
import { borrowers, calculateExpectedLoss, getRiskColor, getPDCategory } from '@/lib/data'

const RATING_COLORS: Record<string, string> = {
  AAA: '#10b981', AA: '#14b8a6', A: '#06b6d4',
  BBB: '#f59e0b', BB: '#f97316', B: '#ef4444',
}

// Build risk matrix grid (PD bucket × Exposure bucket)
const PD_BANDS   = ['0–1%', '1–2%', '2–3%', '3–5%', '5–10%', '10%+']
const EXP_BANDS  = ['<₹20M', '₹20–40M', '₹40–60M', '₹60–80M', '₹80M+']

function pdBand(pd: number) {
  if (pd < 1) return 0
  if (pd < 2) return 1
  if (pd < 3) return 2
  if (pd < 5) return 3
  if (pd < 10) return 4
  return 5
}
function expBand(exp: number) {
  if (exp < 20) return 0
  if (exp < 40) return 1
  if (exp < 60) return 2
  if (exp < 80) return 3
  return 4
}

// Cell severity: higher PD band + higher exposure band = higher severity
function cellSeverity(pd: number, exp: number): number { return pd + exp }
function cellColor(sev: number) {
  if (sev <= 1) return 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
  if (sev <= 3) return 'bg-amber-500/20 border-amber-500/30 text-amber-400'
  if (sev <= 5) return 'bg-orange-500/20 border-orange-500/30 text-orange-400'
  return 'bg-rose-500/20 border-rose-500/30 text-rose-400'
}

// PD trend data (last 6 months, simulated per borrower)
const pdTrend = borrowers.map((b) => ({
  name: b.companyName.split(' ')[0],
  current: b.pd,
  prior: +(b.pd * (0.95 + Math.random() * 0.15)).toFixed(2),
  rating: b.riskRating,
}))

// Concentration risk: top 3 borrowers by exposure
const totalExposure = borrowers.reduce((s, b) => s + b.exposure, 0)
const concentrationData = [...borrowers]
  .sort((a, b) => b.exposure - a.exposure)
  .map((b) => ({
    name: b.companyName.split(' ')[0],
    share: +((b.exposure / totalExposure) * 100).toFixed(1),
    rating: b.riskRating,
  }))

// Scatter: PD vs EL bubble
const scatterData = borrowers.map((b) => ({
  pd: b.pd,
  el: +calculateExpectedLoss(b.exposure, b.pd).toFixed(3),
  z: b.exposure,
  name: b.companyName.split(' ')[0],
  rating: b.riskRating,
}))

export default function RiskMatrixPage() {
  const [hover, setHover] = useState<string | null>(null)

  // Build grid data
  const grid: Record<string, { count: number; names: string[] }> = {}
  borrowers.forEach((b) => {
    const key = `${pdBand(b.pd)}-${expBand(b.exposure)}`
    if (!grid[key]) grid[key] = { count: 0, names: [] }
    grid[key].count++
    grid[key].names.push(b.companyName)
  })

  const totalEL = borrowers.reduce((s, b) => s + calculateExpectedLoss(b.exposure, b.pd), 0)
  const litigationCount = borrowers.filter((b) => b.litigation).length
  const highRiskCount   = borrowers.filter((b) => b.pd >= 3).length

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Risk Matrix</h1>
        <p className="text-sm text-muted-foreground mt-1">Advanced portfolio risk analysis and metrics</p>
      </div>

      {/* Alert strip */}
      {(litigationCount > 0 || highRiskCount > 0) && (
        <div className="flex flex-wrap gap-3">
          {litigationCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-sm text-amber-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{litigationCount} borrower{litigationCount > 1 ? 's' : ''} with active litigation</span>
            </div>
          )}
          {highRiskCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-rose-500/10 border border-rose-500/30 rounded-lg text-sm text-rose-400">
              <Activity className="w-4 h-4 shrink-0" />
              <span>{highRiskCount} borrower{highRiskCount > 1 ? 's' : ''} with PD ≥ 3% require review</span>
            </div>
          )}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Portfolio PD',       value: `${(borrowers.reduce((s,b)=>s+b.pd*b.exposure,0)/totalExposure).toFixed(2)}%`, sub: 'Weighted average', icon: <Activity className="w-5 h-5 text-blue-500" />, bg: 'bg-blue-500/10' },
          { label: 'Total EL',           value: `₹${totalEL.toFixed(2)}M`,  sub: 'LGD = 40% assumed',  icon: <AlertTriangle className="w-5 h-5 text-rose-500" />,    bg: 'bg-rose-500/10' },
          { label: 'High-Risk Borrowers',value: `${highRiskCount}`,          sub: 'PD ≥ 3%',            icon: <TrendingUp className="w-5 h-5 text-amber-500" />,      bg: 'bg-amber-500/10' },
          { label: 'Litigation Watch',   value: `${litigationCount}`,        sub: 'Active legal risk',  icon: <Shield className="w-5 h-5 text-orange-500" />,         bg: 'bg-orange-500/10' },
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

      {/* Heat-map grid */}
      <Card className="bg-card border border-border p-6">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Risk Heat Map — PD vs Exposure
          </h3>
          <Info className="w-4 h-4 text-muted-foreground" title="Each cell shows number of borrowers at that risk intersection" />
        </div>
        <p className="text-xs text-muted-foreground mb-5">Cells show count of borrowers at each PD × Exposure intersection</p>

        {/* Y-axis label */}
        <div className="flex gap-2">
          <div className="flex flex-col items-center justify-center w-8 shrink-0">
            <span className="text-[10px] text-muted-foreground [writing-mode:vertical-lr] rotate-180 tracking-widest uppercase">Exposure Band</span>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr>
                  <th className="pb-2 text-right pr-2 font-normal text-muted-foreground w-16 whitespace-nowrap"></th>
                  {PD_BANDS.map((pd) => (
                    <th key={pd} className="pb-2 text-center font-mono text-muted-foreground whitespace-nowrap px-1">{pd}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EXP_BANDS.map((exp, ei) => (
                  <tr key={exp}>
                    <td className="pr-2 text-right font-mono text-muted-foreground whitespace-nowrap py-1">{exp}</td>
                    {PD_BANDS.map((_, pi) => {
                      const key  = `${pi}-${ei}`
                      const cell = grid[key]
                      const sev  = cellSeverity(pi, ei)
                      const cls  = cellColor(sev)
                      return (
                        <td key={pi} className="px-1 py-1 text-center">
                          <div
                            className={`border rounded h-10 min-w-[56px] flex items-center justify-center cursor-default transition-all ${cls} ${hover === key ? 'ring-1 ring-white/30' : ''}`}
                            onMouseEnter={() => setHover(key)}
                            onMouseLeave={() => setHover(null)}
                            title={cell ? cell.names.join(', ') : 'No borrowers'}
                          >
                            {cell ? (
                              <span className="font-bold text-sm">{cell.count}</span>
                            ) : (
                              <span className="text-muted-foreground/30">—</span>
                            )}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td />
                  <td colSpan={PD_BANDS.length} className="pt-2 text-center text-[10px] text-muted-foreground uppercase tracking-widest">
                    PD Band →
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 text-xs">
          {[
            { cls: 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400', label: 'Low' },
            { cls: 'bg-amber-500/20 border border-amber-500/30 text-amber-400',       label: 'Medium' },
            { cls: 'bg-orange-500/20 border border-orange-500/30 text-orange-400',    label: 'High' },
            { cls: 'bg-rose-500/20 border border-rose-500/30 text-rose-400',          label: 'Critical' },
          ].map(({ cls, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className={`w-4 h-4 rounded ${cls}`} />
              <span className="text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* PD per borrower with delta */}
        <Card className="bg-card border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            PD by Borrower (Current vs Prior Month)
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={pdTrend} barGap={2} barSize={12}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} unit="%" />
              <Tooltip
                formatter={(v: number, name: string) => [`${v.toFixed(2)}%`, name]}
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="prior"   name="Prior Month" fill="#64748b" radius={[3,3,0,0]} />
              <Bar dataKey="current" name="Current"     radius={[3,3,0,0]}>
                {pdTrend.map((entry) => (
                  <Cell key={entry.name} fill={RATING_COLORS[entry.rating] || '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Concentration risk */}
        <Card className="bg-card border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Concentration Risk (% of Portfolio)
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={concentrationData} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" unit="%" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis dataKey="name" type="category" width={64} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip
                formatter={(v: number) => [`${v.toFixed(1)}%`, 'Share']}
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
              />
              <Bar dataKey="share" name="Portfolio Share" radius={[0,4,4,0]}>
                {concentrationData.map((entry) => (
                  <Cell key={entry.name} fill={RATING_COLORS[entry.rating] || '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* PD vs EL scatter + per-borrower risk table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Scatter */}
        <Card className="bg-card border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-1">
            PD vs Expected Loss Bubble Chart
          </h3>
          <p className="text-xs text-muted-foreground mb-4">Bubble size = exposure</p>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="pd"  name="PD" unit="%" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} label={{ value: 'PD (%)', position: 'insideBottom', offset: -4, fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis dataKey="el"  name="EL" unit="M" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} label={{ value: 'EL (₹M)', angle: -90, position: 'insideLeft', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
              <ZAxis dataKey="z" range={[60, 300]} name="Exposure" />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ payload }) => {
                  if (!payload?.length) return null
                  const d = payload[0].payload
                  return (
                    <div className="bg-card border border-border rounded-lg p-3 text-xs space-y-1">
                      <p className="font-medium">{d.name}</p>
                      <p className="text-muted-foreground">PD: <span className="text-foreground font-mono">{d.pd}%</span></p>
                      <p className="text-muted-foreground">EL: <span className="text-foreground font-mono">₹{d.el}M</span></p>
                      <p className="text-muted-foreground">Exposure: <span className="text-foreground font-mono">₹{d.z}M</span></p>
                    </div>
                  )
                }}
              />
              <Scatter data={scatterData} fill="#06b6d4">
                {scatterData.map((entry) => (
                  <Cell key={entry.name} fill={RATING_COLORS[entry.rating] || '#64748b'} fillOpacity={0.8} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </Card>

        {/* Per-borrower risk summary */}
        <Card className="bg-card border border-border p-6">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Individual Risk Summary
          </h3>
          <div className="space-y-3">
            {[...borrowers].sort((a, b) => b.pd - a.pd).map((b) => {
              const el   = calculateExpectedLoss(b.exposure, b.pd)
              const util = (b.exposure / b.limit) * 100
              const cat  = getPDCategory(b.pd)
              return (
                <div key={b.id} className="flex items-center justify-between gap-3 p-3 bg-secondary/20 rounded-lg">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm truncate">{b.companyName}</span>
                      {b.litigation && <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min((b.pd / 10) * 100, 100)}%`,
                            background: RATING_COLORS[b.riskRating]
                          }}
                        />
                      </div>
                      <span className="text-xs font-mono text-muted-foreground">{b.pd}%</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <Badge
                      variant="outline"
                      className="text-xs font-mono"
                      style={{ borderColor: RATING_COLORS[b.riskRating], color: RATING_COLORS[b.riskRating] }}
                    >
                      {b.riskRating}
                    </Badge>
                    <p className="text-xs text-muted-foreground font-mono">EL ₹{el.toFixed(2)}M</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
