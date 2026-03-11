'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MicroBadge } from '@/components/borrower/micro-badge'
import { PDGauge } from '@/components/borrower/pd-gauge'
import { borrowers, calculateExpectedLoss } from '@/lib/data'
import { AlertCircle, TrendingUp, TrendingDown } from 'lucide-react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { Button } from '@/components/ui/button'

interface BorrowerDetailPageProps {
  params: Promise<{ id: string }>
}

export default function BorrowerDetailPage({ params }: BorrowerDetailPageProps) {
  // Client-side params resolution
  const { id } = React.use(params)
  const borrower = borrowers.find((b) => b.id === id)

  if (!borrower) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">Borrower not found</p>
        </div>
      </div>
    )
  }

  const expectedLoss = calculateExpectedLoss(borrower.exposure, borrower.pd)
  const riskFactorsData = Object.entries(borrower.riskFactors).map(([name, value]) => ({
    name,
    value,
  }))

  const financialsData = [
    { name: 'Revenue', value: borrower.financials.revenue },
    { name: 'EBITDA', value: borrower.financials.ebitda },
    { name: 'Debt', value: borrower.financials.debt },
    { name: 'Equity', value: borrower.financials.equity },
  ]

  const cashFlowData = [
    { month: 'Jan', cashFlow: 28.5 },
    { month: 'Feb', cashFlow: 32.1 },
    { month: 'Mar', cashFlow: 35.8 },
    { month: 'Apr', cashFlow: 38.2 },
    { month: 'May', cashFlow: 41.5 },
    { month: 'Jun', cashFlow: 45.2 },
  ]

  return (
    <div className="p-8 space-y-6">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Company Info (60%) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <Card className="bg-card border border-border p-8">
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-foreground">{borrower.companyName}</h1>
                <div className="flex items-center gap-3 mt-4">
                  <Badge variant="outline" className="bg-secondary">
                    {borrower.industry}
                  </Badge>
                  <MicroBadge rating={borrower.riskRating} size="md" />
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t border-border">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Exposure</p>
                    <p className="text-2xl font-bold text-foreground mt-1">
                      ${borrower.exposure.toFixed(1)}M
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Interest Rate</p>
                    <p className="text-2xl font-bold text-accent mt-1">
                      {borrower.interestRate.toFixed(2)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Expected Loss</p>
                    <p className="text-2xl font-bold text-foreground mt-1">
                      ${expectedLoss.toFixed(2)}M
                    </p>
                  </div>
                </div>
              </div>

              {/* CTA */}
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Review Application
              </Button>
            </div>
          </Card>

          {/* Recommendations */}
          <div className="grid grid-cols-2 gap-6">
            <Card className="bg-card border border-border p-6">
              <h3 className="text-sm font-semibold text-foreground mb-3">Limit Recommendation</h3>
              <div className="text-3xl font-bold text-accent mb-2">
                ${borrower.limit.toFixed(1)}M
              </div>
              <p className="text-xs text-muted-foreground">
                Based on 1.5x current exposure
              </p>
            </Card>

            <Card className="bg-card border border-border p-6">
              <h3 className="text-sm font-semibold text-foreground mb-3">Rate Recommendation</h3>
              <div className="text-3xl font-bold text-accent mb-2">
                {(borrower.interestRate + 0.25).toFixed(2)}%
              </div>
              <p className="text-xs text-muted-foreground">
                +25 bps for {borrower.riskRating} rating
              </p>
            </Card>
          </div>
        </div>

        {/* Right: Risk Metrics (40%) */}
        <div className="space-y-6">
          {/* PD Gauge */}
          <Card className="bg-card border border-border p-6">
            <PDGauge pd={borrower.pd} />
          </Card>

          {/* News Sentiment */}
          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold text-foreground mb-4">News Sentiment</h3>
            <div className="flex items-center gap-3">
              {borrower.newsScore > 0 ? (
                <TrendingUp className="w-6 h-6 text-green-500" />
              ) : (
                <TrendingDown className="w-6 h-6 text-red-500" />
              )}
              <div>
                <div className={`text-2xl font-bold ${borrower.newsScore > 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {borrower.newsScore > 0 ? '+' : ''}{borrower.newsScore}
                </div>
                <p className="text-xs text-muted-foreground">Sentiment Score</p>
              </div>
            </div>
          </Card>

          {/* Litigation Alert */}
          {borrower.litigation && (
            <Card className="bg-red-500/10 border border-red-500/30 p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-500">Active Litigation</h4>
                  <p className="text-xs text-red-500/80 mt-1">
                    Monitor case developments closely
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Tabs Section */}
      <Card className="bg-card border border-border">
        <Tabs defaultValue="risk-factors" className="w-full">
          <TabsList className="w-full justify-start border-b border-border bg-transparent rounded-none p-0">
            <TabsTrigger value="risk-factors" className="rounded-none">
              Risk Factors
            </TabsTrigger>
            <TabsTrigger value="financials" className="rounded-none">
              Financials
            </TabsTrigger>
            <TabsTrigger value="cash-flow" className="rounded-none">
              Cash Flow
            </TabsTrigger>
            <TabsTrigger value="collateral" className="rounded-none">
              Collateral
            </TabsTrigger>
            <TabsTrigger value="industry" className="rounded-none">
              Industry Risk
            </TabsTrigger>
          </TabsList>

          {/* Risk Factors */}
          <TabsContent value="risk-factors" className="p-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Risk Factor Breakdown</h3>
              <div style={{ width: '100%', height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={riskFactorsData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis type="number" stroke="#708090" />
                    <YAxis dataKey="name" type="category" stroke="#708090" width={120} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#101418',
                        border: '1px solid #1f2937',
                      }}
                    />
                    <Bar dataKey="value" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          {/* Financials */}
          <TabsContent value="financials" className="p-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Key Financial Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                {financialsData.map((item) => (
                  <div key={item.name} className="bg-secondary rounded p-4">
                    <p className="text-xs text-muted-foreground">{item.name}</p>
                    <p className="text-xl font-bold text-foreground mt-1">
                      ${item.value.toFixed(1)}M
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Cash Flow */}
          <TabsContent value="cash-flow" className="p-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">6-Month Cash Flow Projection</h3>
              <div style={{ width: '100%', height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cashFlowData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="month" stroke="#708090" />
                    <YAxis stroke="#708090" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#101418',
                        border: '1px solid #1f2937',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="cashFlow"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ fill: '#10b981', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          {/* Collateral */}
          <TabsContent value="collateral" className="p-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Collateral Overview</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center p-3 bg-secondary rounded">
                  <span className="text-sm text-foreground">Real Estate</span>
                  <span className="font-semibold text-accent">$42.5M (35%)</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary rounded">
                  <span className="text-sm text-foreground">Equipment</span>
                  <span className="font-semibold text-accent">$28.3M (23%)</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary rounded">
                  <span className="text-sm text-foreground">Inventory</span>
                  <span className="font-semibold text-accent">$35.8M (29%)</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary rounded">
                  <span className="text-sm text-foreground">Receivables</span>
                  <span className="font-semibold text-accent">$16.4M (13%)</span>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Industry Risk */}
          <TabsContent value="industry" className="p-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Industry Peer Comparison</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-foreground">Avg PD (Industry)</span>
                    <span className="text-sm font-semibold">2.8%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-accent" style={{ width: '56%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-foreground">Your PD</span>
                    <span className="text-sm font-semibold text-accent">{borrower.pd.toFixed(2)}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-accent" style={{ width: `${(borrower.pd / 5) * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  )
}

import React from 'react'
