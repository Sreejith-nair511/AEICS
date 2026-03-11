export type RiskRating = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B'

export interface RiskFactors {
  [key: string]: number
}

export interface Borrower {
  id: string
  companyName: string
  industry: string
  riskRating: RiskRating
  pd: number // probability of default 0-100
  exposure: number // in millions
  limit: number // in millions
  interestRate: number
  newsScore: number // -100 to 100
  litigation: boolean
  financials: {
    revenue: number
    ebitda: number
    debt: number
    equity: number
    cash: number
  }
  riskFactors: RiskFactors
}

export interface DashboardMetrics {
  totalExposure: number
  weightedPD: number
  expectedLoss: number
  capitalUtilization: number
}

export const borrowers: Borrower[] = [
  {
    id: '1',
    companyName: 'TechVenture Corp',
    industry: 'Technology',
    riskRating: 'AA',
    pd: 1.2,
    exposure: 45.5,
    limit: 50.0,
    interestRate: 4.5,
    newsScore: 65,
    litigation: false,
    financials: {
      revenue: 325.0,
      ebitda: 89.5,
      debt: 120.0,
      equity: 280.0,
      cash: 42.0,
    },
    riskFactors: {
      'Market Risk': 35,
      'Operational Risk': 25,
      'Leverage': 28,
      'Liquidity': 12,
    },
  },
  {
    id: '2',
    companyName: 'RetailChain Inc',
    industry: 'Retail',
    riskRating: 'BBB',
    pd: 3.8,
    exposure: 28.2,
    limit: 35.0,
    interestRate: 6.2,
    newsScore: -15,
    litigation: true,
    financials: {
      revenue: 215.0,
      ebitda: 32.2,
      debt: 95.0,
      equity: 150.0,
      cash: 18.5,
    },
    riskFactors: {
      'Market Risk': 42,
      'Operational Risk': 38,
      'Leverage': 45,
      'Liquidity': 28,
    },
  },
  {
    id: '3',
    companyName: 'HealthServe Solutions',
    industry: 'Healthcare',
    riskRating: 'A',
    pd: 2.1,
    exposure: 52.8,
    limit: 60.0,
    interestRate: 5.1,
    newsScore: 42,
    litigation: false,
    financials: {
      revenue: 420.0,
      ebitda: 125.6,
      debt: 85.0,
      equity: 320.0,
      cash: 55.0,
    },
    riskFactors: {
      'Market Risk': 28,
      'Operational Risk': 22,
      'Leverage': 18,
      'Liquidity': 8,
    },
  },
  {
    id: '4',
    companyName: 'Energy Partners LLC',
    industry: 'Energy',
    riskRating: 'A',
    pd: 2.4,
    exposure: 78.5,
    limit: 85.0,
    interestRate: 5.8,
    newsScore: 28,
    litigation: false,
    financials: {
      revenue: 580.0,
      ebitda: 165.0,
      debt: 240.0,
      equity: 450.0,
      cash: 75.0,
    },
    riskFactors: {
      'Market Risk': 38,
      'Operational Risk': 32,
      'Leverage': 32,
      'Liquidity': 15,
    },
  },
  {
    id: '5',
    companyName: 'Manufacturing Global',
    industry: 'Manufacturing',
    riskRating: 'BBB',
    pd: 4.2,
    exposure: 35.4,
    limit: 40.0,
    interestRate: 6.5,
    newsScore: -8,
    litigation: false,
    financials: {
      revenue: 280.0,
      ebitda: 45.0,
      debt: 110.0,
      equity: 180.0,
      cash: 22.0,
    },
    riskFactors: {
      'Market Risk': 45,
      'Operational Risk': 42,
      'Leverage': 48,
      'Liquidity': 32,
    },
  },
  {
    id: '6',
    companyName: 'Finance Digital Systems',
    industry: 'Financial Services',
    riskRating: 'AA',
    pd: 0.9,
    exposure: 62.0,
    limit: 70.0,
    interestRate: 4.2,
    newsScore: 78,
    litigation: false,
    financials: {
      revenue: 450.0,
      ebitda: 140.0,
      debt: 110.0,
      equity: 380.0,
      cash: 65.0,
    },
    riskFactors: {
      'Market Risk': 22,
      'Operational Risk': 18,
      'Leverage': 20,
      'Liquidity': 5,
    },
  },
]

export const portfolioMetrics: DashboardMetrics = {
  totalExposure: 302.4,
  weightedPD: 2.4,
  expectedLoss: 7.25,
  capitalUtilization: 72.5,
}

export const industryExposure = [
  { name: 'Technology', value: 45.5, exposure: 15.05 },
  { name: 'Healthcare', value: 52.8, exposure: 17.47 },
  { name: 'Energy', value: 78.5, exposure: 25.95 },
  { name: 'Financial Services', value: 62.0, exposure: 20.50 },
  { name: 'Retail', value: 28.2, exposure: 9.33 },
  { name: 'Manufacturing', value: 35.4, exposure: 11.70 },
]

export const riskRatingDistribution = [
  { rating: 'AAA', count: 0 },
  { rating: 'AA', count: 2 },
  { rating: 'A', count: 2 },
  { rating: 'BBB', count: 2 },
  { rating: 'BB', count: 0 },
  { rating: 'B', count: 0 },
]

export const portfolioTrend = [
  { month: 'Jan', exposure: 265.8, pd: 2.8 },
  { month: 'Feb', exposure: 271.2, pd: 2.7 },
  { month: 'Mar', exposure: 278.5, pd: 2.6 },
  { month: 'Apr', exposure: 285.0, pd: 2.5 },
  { month: 'May', exposure: 291.8, pd: 2.45 },
  { month: 'Jun', exposure: 302.4, pd: 2.4 },
]

export function calculateExpectedLoss(exposure: number, pd: number): number {
  // LGD (Loss Given Default) assumed at 40%
  const LGD = 0.4
  return (exposure * pd * LGD) / 100
}

export function getRiskColor(rating: RiskRating): string {
  const colors: Record<RiskRating, string> = {
    'AAA': '#10b981',
    'AA': '#14b8a6',
    'A': '#06b6d4',
    'BBB': '#f59e0b',
    'BB': '#f97316',
    'B': '#ef4444',
  }
  return colors[rating]
}

export function getPDCategory(pd: number): string {
  if (pd < 1.5) return 'Low'
  if (pd < 3) return 'Medium'
  if (pd < 5) return 'High'
  return 'Very High'
}
