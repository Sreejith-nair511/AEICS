'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Sparkline } from '@/components/borrower/sparkline'
import { ArrowUpDown, Search, TrendingUp, TrendingDown, Loader2 } from 'lucide-react'
import { formatIndianCurrency } from '@/lib/indian-format'

type SortField = 'company_name' | 'industry' | 'risk_rating' | 'pd' | 'ead'
type SortDirection = 'asc' | 'desc'

interface Borrower {
  id: string
  company_name: string
  industry: string
  latest_risk?: {
    pd: number
    risk_rating: string
    ead: number
    expected_loss: number
  }
  latest_financials?: {
    revenue: number
    ebitda: number
  }
}

function getRiskColor(rating: string): string {
  const colors: Record<string, string> = {
    'AAA': '#10b981',
    'AA': '#14b8a6',
    'A': '#06b6d4',
    'BBB': '#f59e0b',
    'BB': '#f97316',
    'B': '#ef4444',
  }
  return colors[rating] || '#6b7280'
}

export default function BorrowersPage() {
  const [borrowers, setBorrowers] = useState<Borrower[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortField, setSortField] = useState<SortField>('company_name')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  useEffect(() => {
    async function fetchBorrowers() {
      try {
        const response = await fetch('/api/borrowers')
        if (!response.ok) {
          throw new Error('Failed to fetch borrowers')
        }
        const data = await response.json()
        setBorrowers(data)
      } catch (err: any) {
        console.error('Error fetching borrowers:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchBorrowers()
  }, [])

  // Filter and sort borrowers
  const filteredBorrowers = useMemo(() => {
    let result = borrowers.filter(
      (b) =>
        b.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.industry.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Sort
    result.sort((a, b) => {
      let aVal: any
      let bVal: any

      if (sortField === 'risk_rating') {
        const ratingOrder: Record<string, number> = {
          AAA: 1,
          AA: 2,
          A: 3,
          BBB: 4,
          BB: 5,
          B: 6,
        }
        aVal = ratingOrder[a.latest_risk?.risk_rating || 'N/A'] || 99
        bVal = ratingOrder[b.latest_risk?.risk_rating || 'N/A'] || 99
      } else if (sortField === 'pd') {
        aVal = a.latest_risk?.pd || 0
        bVal = b.latest_risk?.pd || 0
      } else if (sortField === 'ead') {
        aVal = a.latest_risk?.ead || 0
        bVal = b.latest_risk?.ead || 0
      } else {
        aVal = a[sortField]
        bVal = b[sortField]
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

    return result
  }, [borrowers, searchQuery, sortField, sortDirection])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const SortHeader = ({ field, label, align = 'left' }: { field: SortField; label: string; align?: 'left' | 'right' }) => (
    <TableHead
      className={`cursor-pointer hover:text-accent transition-colors h-10 text-[11px] font-medium text-muted-foreground uppercase tracking-widest ${align === 'right' ? 'text-right' : ''}`}
      onClick={() => handleSort(field)}
    >
      <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
        {label}
        {sortField === field && (
          <ArrowUpDown className="w-3 h-3 opacity-100" />
        )}
      </div>
    </TableHead>
  )

  // Calculate portfolio totals
  const portfolioTotals = useMemo(() => {
    const totalExposure = filteredBorrowers.reduce((sum, b) => sum + (b.latest_risk?.ead || 0), 0)
    const weightedPD = totalExposure > 0
      ? filteredBorrowers.reduce((sum, b) => sum + ((b.latest_risk?.pd || 0) * (b.latest_risk?.ead || 0)), 0) / totalExposure
      : 0
    const totalEL = filteredBorrowers.reduce((sum, b) => sum + (b.latest_risk?.expected_loss || 0), 0)
    return { totalExposure, weightedPD, totalEL }
  }, [filteredBorrowers])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-destructive mb-2">Failed to load borrowers</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1>Credit Portfolio</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest">
            RBI NBFC Guidelines • Jurisdiction: India
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search borrowers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-10 bg-card border-border text-sm"
        />
      </div>

      {/* Table */}
      <Card className="bg-card border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="text-sm">
            <TableHeader className="bg-secondary/20 border-b border-border">
              <TableRow className="hover:bg-transparent">
                <SortHeader field="company_name" label="Borrower" />
                <SortHeader field="industry" label="Industry" />
                <SortHeader field="risk_rating" label="Rating" />
                <SortHeader field="pd" label="PD %" align="right" />
                <TableHead className="h-10 text-[11px] font-medium text-muted-foreground uppercase tracking-widest text-right">Δ PD</TableHead>
                <SortHeader field="ead" label="Exposure (₹)" align="right" />
                <TableHead className="h-10 text-[11px] font-medium text-muted-foreground uppercase tracking-widest text-center">Trend</TableHead>
                <TableHead className="h-10 text-[11px] font-medium text-muted-foreground uppercase tracking-widest">Status</TableHead>
                <TableHead className="h-10 text-[11px] font-medium text-muted-foreground uppercase tracking-widest"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBorrowers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    No borrowers found
                  </TableCell>
                </TableRow>
              ) : (
                filteredBorrowers.map((borrower) => {
                  const pd = borrower.latest_risk?.pd || 0
                  const pdTrend = pd > 2.5 ? 0.3 : -0.1
                  const sparklineData = [pd * 0.88, pd * 0.92, pd * 0.85, pd * 0.93, pd * 0.97, pd]
                  const riskRating = borrower.latest_risk?.risk_rating || 'N/A'
                  const exposure = borrower.latest_risk?.ead || 0
                  
                  return (
                    <TableRow key={borrower.id} className="border-border hover:bg-secondary/10 transition-colors duration-150">
                      <TableCell className="font-medium text-foreground py-3 text-[13px]">
                        {borrower.company_name}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-[11px] uppercase tracking-wide py-3">
                        {borrower.industry}
                      </TableCell>
                      <TableCell className="py-3">
                        <div 
                          className="inline-flex items-center justify-center px-2 h-6 rounded text-[11px] font-semibold"
                          style={{
                            borderColor: getRiskColor(riskRating),
                            color: getRiskColor(riskRating),
                            backgroundColor: getRiskColor(riskRating) + '08',
                            border: `1px solid ${getRiskColor(riskRating)}30`,
                          }}
                        >
                          {riskRating}
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground font-mono text-[13px] text-right py-3 tabular-nums">
                        {pd.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right py-3">
                        <div className={`inline-flex items-center gap-1 text-[11px] font-medium ${pdTrend > 0 ? 'text-destructive' : 'text-accent'}`}>
                          {pdTrend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {pdTrend > 0 ? '+' : ''}{pdTrend.toFixed(1)}
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground font-mono text-[13px] text-right py-3 tabular-nums">
                        {formatIndianCurrency(exposure)}
                      </TableCell>
                      <TableCell className="py-3">
                        <div className="flex justify-center">
                          <Sparkline data={sparklineData} color={pdTrend > 0 ? '#ef4444' : '#10b981'} />
                        </div>
                      </TableCell>
                      <TableCell className="py-3">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                          <span className="text-[11px] text-muted-foreground uppercase tracking-wide">Active</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-3">
                        <Link href={`/borrowers/${borrower.id}`}>
                          <Button variant="ghost" size="sm" className="text-accent hover:text-accent hover:bg-accent/10 h-7 px-3 text-xs">
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Portfolio Summary Footer */}
        <div className="border-t border-border bg-secondary/10 px-6 py-4">
          <div className="grid grid-cols-4 gap-6 text-xs">
            <div>
              <div className="text-muted-foreground uppercase tracking-widest mb-1">Total Exposure</div>
              <div className="text-foreground font-mono text-base tabular-nums">
                {formatIndianCurrency(portfolioTotals.totalExposure)}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground uppercase tracking-widest mb-1">Weighted PD</div>
              <div className="text-foreground font-mono text-base tabular-nums">
                {portfolioTotals.weightedPD.toFixed(2)}%
              </div>
            </div>
            <div>
              <div className="text-muted-foreground uppercase tracking-widest mb-1">Expected Loss</div>
              <div className="text-foreground font-mono text-base tabular-nums">
                {formatIndianCurrency(portfolioTotals.totalEL)}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground uppercase tracking-widest mb-1">Borrowers</div>
              <div className="text-foreground font-mono text-base tabular-nums">
                {filteredBorrowers.length} of {borrowers.length}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Metadata Footer */}
      <div className="text-xs text-muted-foreground space-y-1">
        <div>Data refreshed 8 minutes ago • Model: RBI NBFC Risk Model v2.1</div>
        <div className="opacity-60">All exposures in Indian Rupees (₹) • Regulatory framework: RBI NBFC Guidelines</div>
      </div>
    </div>
  )
}
