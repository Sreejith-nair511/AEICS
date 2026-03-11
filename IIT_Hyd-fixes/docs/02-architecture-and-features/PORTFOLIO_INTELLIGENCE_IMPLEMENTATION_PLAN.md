# Portfolio Intelligence Module - Implementation Plan

## Executive Summary

This document outlines the complete implementation plan for integrating broker portfolio data (Zerodha, Groww) with the existing credit underwriting platform. The module will enable real-time portfolio tracking, credit-portfolio linkage, stock sentiment analysis, and comprehensive risk overlay.

**Key Objectives:**
- Secure broker API integration (Zerodha Kite Connect)
- CSV-based portfolio import (Groww fallback)
- Real-time portfolio analytics and tracking
- Credit + portfolio risk correlation
- Stock-level news and sentiment analysis
- Regulatory compliance (RBI, SEBI, DPDP Act)

**Timeline:** 6-8 weeks for full implementation
**Compliance:** RBI NBFC Guidelines, SEBI regulations, DPDP Act 2023

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Database Schema](#database-schema)
3. [Zerodha Kite Connect Integration](#zerodha-integration)
4. [Groww CSV Integration](#groww-integration)
5. [Portfolio Analytics Engine](#analytics-engine)
6. [Credit-Portfolio Linkage](#credit-portfolio-linkage)
7. [Stock News & Sentiment](#news-sentiment)
8. [Security & Compliance](#security-compliance)
9. [API Endpoints](#api-endpoints)
10. [UI Components](#ui-components)
11. [Implementation Phases](#implementation-phases)
12. [Testing Strategy](#testing-strategy)

---

## 1. Architecture Overview {#architecture-overview}

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Portfolio   │  │   Broker     │  │   Holdings   │     │
│  │  Dashboard   │  │  Connection  │  │   Analysis   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Layer (Next.js API)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Broker     │  │  Portfolio   │  │    Stock     │     │
│  │   OAuth      │  │   Sync       │  │   Sentiment  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Zerodha    │  │   Supabase   │  │  News APIs   │
│ Kite Connect │  │   Database   │  │  (Google)    │
└──────────────┘  └──────────────┘  └──────────────┘
```

### Data Flow

1. **Broker Connection**: User initiates OAuth flow → Tokens stored encrypted
2. **Portfolio Sync**: Scheduled job fetches holdings → Stores in database
3. **Analytics**: Real-time calculations on portfolio data
4. **Credit Linkage**: Correlates borrower credit with portfolio exposure
5. **Sentiment**: Fetches news for holdings → Sentiment scoring
6. **Risk Overlay**: Combines credit risk + market risk

---

## 2. Database Schema {#database-schema}

### New Tables Required


#### 2.1 broker_connections

Stores encrypted broker API credentials and connection status.

```sql
CREATE TABLE broker_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  broker_name TEXT NOT NULL CHECK (broker_name IN ('zerodha', 'groww', 'upstox', 'angel_one')),
  
  -- Encrypted credentials (using Supabase Vault or application-level encryption)
  api_key_encrypted TEXT,
  access_token_encrypted TEXT,
  refresh_token_encrypted TEXT,
  
  -- Connection metadata
  connection_status TEXT NOT NULL DEFAULT 'pending' CHECK (connection_status IN ('pending', 'active', 'expired', 'revoked', 'error')),
  last_sync_at TIMESTAMPTZ,
  token_expires_at TIMESTAMPTZ,
  
  -- Audit fields
  connected_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, broker_name)
);

CREATE INDEX idx_broker_connections_user ON broker_connections(user_id);
CREATE INDEX idx_broker_connections_org ON broker_connections(organization_id);
CREATE INDEX idx_broker_connections_status ON broker_connections(connection_status);
```

#### 2.2 portfolio_holdings

Stores current and historical portfolio holdings.

```sql
CREATE TABLE portfolio_holdings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  broker_connection_id UUID NOT NULL REFERENCES broker_connections(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- Stock identification
  symbol TEXT NOT NULL,
  exchange TEXT NOT NULL CHECK (exchange IN ('NSE', 'BSE', 'MCX')),
  isin TEXT,
  company_name TEXT NOT NULL,
  
  -- Holding details
  quantity NUMERIC NOT NULL,
  average_price NUMERIC NOT NULL,
  current_price NUMERIC NOT NULL,
  last_price_update TIMESTAMPTZ,
  
  -- Calculated values
  invested_value NUMERIC GENERATED ALWAYS AS (quantity * average_price) STORED,
  current_value NUMERIC GENERATED ALWAYS AS (quantity * current_price) STORED,
  pnl NUMERIC GENERATED ALWAYS AS ((quantity * current_price) - (quantity * average_price)) STORED,
  pnl_percentage NUMERIC GENERATED ALWAYS AS (
    CASE 
      WHEN (quantity * average_price) > 0 
      THEN (((quantity * current_price) - (quantity * average_price)) / (quantity * average_price)) * 100
      ELSE 0
    END
  ) STORED,
  
  -- Metadata
  sector TEXT,
  industry TEXT,
  market_cap_category TEXT CHECK (market_cap_category IN ('large_cap', 'mid_cap', 'small_cap', 'micro_cap')),
  
  -- Timestamps
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(broker_connection_id, symbol, exchange, snapshot_date)
);

CREATE INDEX idx_portfolio_holdings_user ON portfolio_holdings(user_id);
CREATE INDEX idx_portfolio_holdings_org ON portfolio_holdings(organization_id);
CREATE INDEX idx_portfolio_holdings_symbol ON portfolio_holdings(symbol);
CREATE INDEX idx_portfolio_holdings_date ON portfolio_holdings(snapshot_date DESC);
CREATE INDEX idx_portfolio_holdings_broker ON portfolio_holdings(broker_connection_id);
```

#### 2.3 portfolio_transactions

Tracks all buy/sell transactions.

```sql
CREATE TABLE portfolio_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  broker_connection_id UUID NOT NULL REFERENCES broker_connections(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- Transaction details
  symbol TEXT NOT NULL,
  exchange TEXT NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('buy', 'sell', 'dividend', 'bonus', 'split')),
  quantity NUMERIC NOT NULL,
  price NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  
  -- Charges and taxes
  brokerage NUMERIC DEFAULT 0,
  stt NUMERIC DEFAULT 0,
  exchange_charges NUMERIC DEFAULT 0,
  gst NUMERIC DEFAULT 0,
  sebi_charges NUMERIC DEFAULT 0,
  stamp_duty NUMERIC DEFAULT 0,
  
  -- Transaction metadata
  order_id TEXT,
  trade_id TEXT,
  transaction_date TIMESTAMPTZ NOT NULL,
  settlement_date DATE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_portfolio_transactions_user ON portfolio_transactions(user_id);
CREATE INDEX idx_portfolio_transactions_symbol ON portfolio_transactions(symbol);
CREATE INDEX idx_portfolio_transactions_date ON portfolio_transactions(transaction_date DESC);
CREATE INDEX idx_portfolio_transactions_broker ON portfolio_transactions(broker_connection_id);
```

#### 2.4 stock_sentiment

Stores news and sentiment analysis for stocks.

```sql
CREATE TABLE stock_sentiment (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  symbol TEXT NOT NULL,
  exchange TEXT NOT NULL,
  
  -- News article
  title TEXT NOT NULL,
  description TEXT,
  url TEXT,
  source TEXT,
  published_at TIMESTAMPTZ NOT NULL,
  
  -- Sentiment analysis
  sentiment_score NUMERIC CHECK (sentiment_score >= -1 AND sentiment_score <= 1),
  sentiment_label TEXT CHECK (sentiment_label IN ('positive', 'neutral', 'negative')),
  confidence NUMERIC CHECK (confidence >= 0 AND confidence <= 1),
  
  -- Keywords and entities
  keywords TEXT[],
  entities JSONB,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(symbol, url)
);

CREATE INDEX idx_stock_sentiment_symbol ON stock_sentiment(symbol);
CREATE INDEX idx_stock_sentiment_date ON stock_sentiment(published_at DESC);
CREATE INDEX idx_stock_sentiment_score ON stock_sentiment(sentiment_score);
```

#### 2.5 borrower_portfolio_exposure

Links borrowers to portfolio holdings (for promoter holdings tracking).

```sql
CREATE TABLE borrower_portfolio_exposure (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  borrower_id UUID NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- Stock identification
  symbol TEXT NOT NULL,
  exchange TEXT NOT NULL,
  company_name TEXT NOT NULL,
  
  -- Exposure tracking
  exposure_type TEXT NOT NULL CHECK (exposure_type IN ('promoter_holding', 'pledged_shares', 'collateral', 'related_party')),
  quantity NUMERIC,
  value_estimate NUMERIC,
  
  -- Risk metrics
  concentration_risk NUMERIC,
  liquidity_risk TEXT CHECK (liquidity_risk IN ('low', 'medium', 'high')),
  
  -- Metadata
  notes TEXT,
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES users(id),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_borrower_portfolio_borrower ON borrower_portfolio_exposure(borrower_id);
CREATE INDEX idx_borrower_portfolio_symbol ON borrower_portfolio_exposure(symbol);
```

#### 2.6 portfolio_analytics_cache

Caches computed analytics for performance.

```sql
CREATE TABLE portfolio_analytics_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- Analytics data
  metric_type TEXT NOT NULL CHECK (metric_type IN ('total_value', 'sector_allocation', 'risk_metrics', 'performance')),
  metric_data JSONB NOT NULL,
  
  -- Cache metadata
  computed_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  
  UNIQUE(user_id, metric_type)
);

CREATE INDEX idx_portfolio_analytics_user ON portfolio_analytics_cache(user_id);
CREATE INDEX idx_portfolio_analytics_expires ON portfolio_analytics_cache(expires_at);
```

### Row Level Security (RLS) Policies


```sql
-- RLS for broker_connections
ALTER TABLE broker_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own broker connections"
  ON broker_connections FOR SELECT
  USING (user_id = (SELECT id FROM users WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Users can insert their own broker connections"
  ON broker_connections FOR INSERT
  WITH CHECK (user_id = (SELECT id FROM users WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'));

-- RLS for portfolio_holdings
ALTER TABLE portfolio_holdings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own holdings"
  ON portfolio_holdings FOR SELECT
  USING (user_id = (SELECT id FROM users WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'));

-- Similar policies for other tables...
```

---

## 3. Zerodha Kite Connect Integration {#zerodha-integration}

### 3.1 Prerequisites

1. **Zerodha Kite Connect Account**
   - Register at: https://kite.trade/
   - Create app to get API Key and Secret
   - Cost: ₹2,000/month per app

2. **Required Scopes**
   - `holdings` - Read portfolio holdings
   - `orders` - Read order history
   - `positions` - Read positions

### 3.2 OAuth Flow Implementation

```typescript
// lib/brokers/zerodha/oauth.ts

import crypto from 'crypto'
import { supabaseAdmin } from '@/lib/supabase/server'

const ZERODHA_API_KEY = process.env.ZERODHA_API_KEY!
const ZERODHA_API_SECRET = process.env.ZERODHA_API_SECRET!
const REDIRECT_URI = process.env.NEXT_PUBLIC_APP_URL + '/api/brokers/zerodha/callback'

export function generateZerodhaAuthUrl(userId: string): string {
  const state = crypto.randomBytes(32).toString('hex')
  
  // Store state in session or database for verification
  // This prevents CSRF attacks
  
  const params = new URLSearchParams({
    api_key: ZERODHA_API_KEY,
    redirect_params: state
  })
  
  return `https://kite.zerodha.com/connect/login?${params.toString()}`
}

export async function handleZerodhaCallback(
  requestToken: string,
  userId: string,
  organizationId: string
) {
  // Generate checksum
  const checksum = crypto
    .createHash('sha256')
    .update(ZERODHA_API_KEY + requestToken + ZERODHA_API_SECRET)
    .digest('hex')
  
  // Exchange request token for access token
  const response = await fetch('https://api.kite.trade/session/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      api_key: ZERODHA_API_KEY,
      request_token: requestToken,
      checksum: checksum
    })
  })
  
  const data = await response.json()
  
  if (!data.data?.access_token) {
    throw new Error('Failed to get access token')
  }
  
  // Encrypt tokens before storing
  const encryptedAccessToken = await encryptToken(data.data.access_token)
  
  // Store in database
  await supabaseAdmin.from('broker_connections').upsert({
    user_id: userId,
    organization_id: organizationId,
    broker_name: 'zerodha',
    access_token_encrypted: encryptedAccessToken,
    connection_status: 'active',
    connected_at: new Date().toISOString()
  })
  
  return data.data
}

// Token encryption using AES-256-GCM
async function encryptToken(token: string): Promise<string> {
  const algorithm = 'aes-256-gcm'
  const key = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex')
  const iv = crypto.randomBytes(16)
  
  const cipher = crypto.createCipheriv(algorithm, key, iv)
  let encrypted = cipher.update(token, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  const authTag = cipher.getAuthTag()
  
  // Return iv:authTag:encrypted
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`
}

async function decryptToken(encryptedToken: string): Promise<string> {
  const [ivHex, authTagHex, encrypted] = encryptedToken.split(':')
  
  const algorithm = 'aes-256-gcm'
  const key = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex')
  const iv = Buffer.from(ivHex, 'hex')
  const authTag = Buffer.from(authTagHex, 'hex')
  
  const decipher = crypto.createDecipheriv(algorithm, key, iv)
  decipher.setAuthTag(authTag)
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  
  return decrypted
}
```

### 3.3 Fetching Holdings

```typescript
// lib/brokers/zerodha/client.ts

export class ZerodhaClient {
  private apiKey: string
  private accessToken: string
  
  constructor(apiKey: string, accessToken: string) {
    this.apiKey = apiKey
    this.accessToken = accessToken
  }
  
  async getHoldings() {
    const response = await fetch('https://api.kite.trade/portfolio/holdings', {
      headers: {
        'X-Kite-Version': '3',
        'Authorization': `token ${this.apiKey}:${this.accessToken}`
      }
    })
    
    if (!response.ok) {
      throw new Error(`Zerodha API error: ${response.status}`)
    }
    
    const data = await response.json()
    return data.data
  }
  
  async getPositions() {
    const response = await fetch('https://api.kite.trade/portfolio/positions', {
      headers: {
        'X-Kite-Version': '3',
        'Authorization': `token ${this.apiKey}:${this.accessToken}`
      }
    })
    
    const data = await response.json()
    return data.data
  }
  
  async getOrders() {
    const response = await fetch('https://api.kite.trade/orders', {
      headers: {
        'X-Kite-Version': '3',
        'Authorization': `token ${this.apiKey}:${this.accessToken}`
      }
    })
    
    const data = await response.json()
    return data.data
  }
}
```

### 3.4 Sync Service

```typescript
// services/portfolio-sync.ts

import { ZerodhaClient } from '@/lib/brokers/zerodha/client'
import { supabaseAdmin } from '@/lib/supabase/server'

export async function syncZerodhaPortfolio(
  brokerConnectionId: string,
  userId: string,
  organizationId: string
) {
  // Get decrypted access token
  const { data: connection } = await supabaseAdmin
    .from('broker_connections')
    .select('access_token_encrypted')
    .eq('id', brokerConnectionId)
    .single()
  
  if (!connection) throw new Error('Connection not found')
  
  const accessToken = await decryptToken(connection.access_token_encrypted)
  const client = new ZerodhaClient(process.env.ZERODHA_API_KEY!, accessToken)
  
  // Fetch holdings
  const holdings = await client.getHoldings()
  
  // Transform and store
  const holdingsData = holdings.map((holding: any) => ({
    broker_connection_id: brokerConnectionId,
    user_id: userId,
    organization_id: organizationId,
    symbol: holding.tradingsymbol,
    exchange: holding.exchange,
    isin: holding.isin,
    company_name: holding.tradingsymbol, // Map to company name
    quantity: holding.quantity,
    average_price: holding.average_price,
    current_price: holding.last_price,
    last_price_update: new Date().toISOString(),
    sector: null, // Fetch from master data
    industry: null,
    snapshot_date: new Date().toISOString().split('T')[0]
  }))
  
  // Upsert holdings
  await supabaseAdmin
    .from('portfolio_holdings')
    .upsert(holdingsData, {
      onConflict: 'broker_connection_id,symbol,exchange,snapshot_date'
    })
  
  // Update last sync time
  await supabaseAdmin
    .from('broker_connections')
    .update({ last_sync_at: new Date().toISOString() })
    .eq('id', brokerConnectionId)
  
  return { synced: holdingsData.length }
}
```

---

## 4. Groww CSV Integration {#groww-integration}

### 4.1 CSV Format

Groww provides portfolio export in CSV format:

```csv
Symbol,Quantity,Avg Price,Current Price,P&L,P&L %
RELIANCE,10,2450.50,2580.00,1295.00,5.29
TCS,5,3200.00,3450.00,1250.00,7.81
```

### 4.2 CSV Parser

```typescript
// lib/brokers/groww/csv-parser.ts

import Papa from 'papaparse'

export interface GrowwHolding {
  symbol: string
  quantity: number
  avgPrice: number
  currentPrice: number
  pnl: number
  pnlPercentage: number
}

export function parseGrowwCSV(csvContent: string): GrowwHolding[] {
  const result = Papa.parse<any>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => {
      // Normalize headers
      return header.trim().toLowerCase().replace(/\s+/g, '_')
    }
  })
  
  return result.data.map(row => ({
    symbol: row.symbol,
    quantity: parseFloat(row.quantity),
    avgPrice: parseFloat(row.avg_price || row.average_price),
    currentPrice: parseFloat(row.current_price || row.ltp),
    pnl: parseFloat(row.pnl || row['p&l']),
    pnlPercentage: parseFloat(row.pnl_percentage || row['p&l_%'])
  }))
}
```

### 4.3 CSV Upload Handler

```typescript
// app/api/brokers/groww/upload/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { parseGrowwCSV } from '@/lib/brokers/groww/csv-parser'
import { supabaseAdmin } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    
    const csvContent = await file.text()
    const holdings = parseGrowwCSV(csvContent)
    
    // Create or get broker connection
    const { data: connection } = await supabaseAdmin
      .from('broker_connections')
      .upsert({
        user_id: user.userId,
        organization_id: user.organizationId,
        broker_name: 'groww',
        connection_status: 'active',
        last_sync_at: new Date().toISOString()
      }, {
        onConflict: 'user_id,broker_name'
      })
      .select()
      .single()
    
    // Store holdings
    const holdingsData = holdings.map(holding => ({
      broker_connection_id: connection.id,
      user_id: user.userId,
      organization_id: user.organizationId,
      symbol: holding.symbol,
      exchange: 'NSE', // Default to NSE
      company_name: holding.symbol,
      quantity: holding.quantity,
      average_price: holding.avgPrice,
      current_price: holding.currentPrice,
      last_price_update: new Date().toISOString(),
      snapshot_date: new Date().toISOString().split('T')[0]
    }))
    
    await supabaseAdmin
      .from('portfolio_holdings')
      .upsert(holdingsData, {
        onConflict: 'broker_connection_id,symbol,exchange,snapshot_date'
      })
    
    return NextResponse.json({
      success: true,
      imported: holdings.length
    })
  } catch (error: any) {
    console.error('CSV upload error:', error)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
```

---

## 5. Portfolio Analytics Engine {#analytics-engine}

### 5.1 Core Metrics Calculator

```typescript
// services/portfolio-analytics.ts

export interface PortfolioMetrics {
  totalValue: number
  totalInvested: number
  totalPnL: number
  totalPnLPercentage: number
  dayChange: number
  dayChangePercentage: number
  holdingsCount: number
  sectorAllocation: Array<{ sector: string; value: number; percentage: number }>
  topGainers: Array<{ symbol: string; pnl: number; pnlPercentage: number }>
  topLosers: Array<{ symbol: string; pnl: number; pnlPercentage: number }>
  concentrationRisk: number
}

export async function calculatePortfolioMetrics(
  userId: string
): Promise<PortfolioMetrics> {
  const { data: holdings } = await supabaseAdmin
    .from('portfolio_holdings')
    .select('*')
    .eq('user_id', userId)
    .eq('snapshot_date', new Date().toISOString().split('T')[0])
  
  if (!holdings || holdings.length === 0) {
    return getEmptyMetrics()
  }
  
  const totalValue = holdings.reduce((sum, h) => sum + h.current_value, 0)
  const totalInvested = holdings.reduce((sum, h) => sum + h.invested_value, 0)
  const totalPnL = totalValue - totalInvested
  const totalPnLPercentage = (totalPnL / totalInvested) * 100
  
  // Sector allocation
  const sectorMap = new Map<string, number>()
  holdings.forEach(h => {
    const sector = h.sector || 'Unknown'
    sectorMap.set(sector, (sectorMap.get(sector) || 0) + h.current_value)
  })
  
  const sectorAllocation = Array.from(sectorMap.entries()).map(([sector, value]) => ({
    sector,
    value,
    percentage: (value / totalValue) * 100
  }))
  
  // Top gainers/losers
  const sorted = [...holdings].sort((a, b) => b.pnl_percentage - a.pnl_percentage)
  const topGainers = sorted.slice(0, 5).map(h => ({
    symbol: h.symbol,
    pnl: h.pnl,
    pnlPercentage: h.pnl_percentage
  }))
  const topLosers = sorted.slice(-5).reverse().map(h => ({
    symbol: h.symbol,
    pnl: h.pnl,
    pnlPercentage: h.pnl_percentage
  }))
  
  // Concentration risk (Herfindahl index)
  const concentrationRisk = holdings.reduce((sum, h) => {
    const weight = h.current_value / totalValue
    return sum + (weight * weight)
  }, 0)
  
  return {
    totalValue,
    totalInvested,
    totalPnL,
    totalPnLPercentage,
    dayChange: 0, // Calculate from previous day
    dayChangePercentage: 0,
    holdingsCount: holdings.length,
    sectorAllocation,
    topGainers,
    topLosers,
    concentrationRisk
  }
}
```

---

## 6. Credit-Portfolio Linkage {#credit-portfolio-linkage}

### 6.1 Correlation Analysis

```typescript
// services/credit-portfolio-correlation.ts

export interface CreditPortfolioRisk {
  borrowerId: string
  borrowerName: string
  creditExposure: number
  portfolioExposure: number
  totalExposure: number
  correlationRisk: 'low' | 'medium' | 'high'
  recommendations: string[]
}

export async function analyzeCreditPortfolioCorrelation(
  userId: string,
  organizationId: string
): Promise<CreditPortfolioRisk[]> {
  // Get borrowers with portfolio exposure
  const { data: exposures } = await supabaseAdmin
    .from('borrower_portfolio_exposure')
    .select(`
      *,
      borrowers (
        id,
        company_name,
        industry,
        risk_outputs (pd, ead)
      )
    `)
    .eq('organization_id', organizationId)
  
  // Get user's portfolio holdings
  const { data: holdings } = await supabaseAdmin
    .from('portfolio_holdings')
    .select('*')
    .eq('user_id', userId)
  
  const risks: CreditPortfolioRisk[] = []
  
  for (const exposure of exposures || []) {
    const borrower = exposure.borrowers
    const latestRisk = borrower.risk_outputs?.[0]
    
    // Find matching holdings
    const matchingHoldings = holdings?.filter(
      h => h.symbol === exposure.symbol && h.exchange === exposure.exchange
    ) || []
    
    const portfolioExposure = matchingHoldings.reduce(
      (sum, h) => sum + h.current_value,
      0
    )
    
    const creditExposure = latestRisk?.ead || 0
    const totalExposure = creditExposure + portfolioExposure
    
    // Determine correlation risk
    let correlationRisk: 'low' | 'medium' | 'high' = 'low'
    const recommendations: string[] = []
    
    if (portfolioExposure > creditExposure * 0.5) {
      correlationRisk = 'high'
      recommendations.push('High portfolio concentration in borrower stock')
      recommendations.push('Consider reducing equity exposure')
    } else if (portfolioExposure > creditExposure * 0.2) {
      correlationRisk = 'medium'
      recommendations.push('Moderate correlation between credit and equity exposure')
    }
    
    if (latestRisk?.pd > 5) {
      recommendations.push('Borrower has elevated credit risk')
      recommendations.push('Monitor stock price movements closely')
    }
    
    risks.push({
      borrowerId: borrower.id,
      borrowerName: borrower.company_name,
      creditExposure,
      portfolioExposure,
      totalExposure,
      correlationRisk,
      recommendations
    })
  }
  
  return risks.sort((a, b) => b.totalExposure - a.totalExposure)
}
```

---

## 7. Stock News & Sentiment {#news-sentiment}

### 7.1 Stock News Fetcher

```typescript
// services/stock-news.ts

export async function fetchStockNews(symbol: string) {
  const query = `${symbol} NSE stock`
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`
  
  const response = await fetch(url)
  const xml = await response.text()
  
  // Parse RSS feed
  const articles = parseRSSFeed(xml)
  
  // Analyze sentiment for each article
  const articlesWithSentiment = await Promise.all(
    articles.map(async article => ({
      ...article,
      sentiment: await analyzeSentiment(article.title + ' ' + article.description)
    }))
  )
  
  return articlesWithSentiment
}

async function analyzeSentiment(text: string) {
  // Simple keyword-based sentiment
  const positiveKeywords = ['surge', 'gain', 'profit', 'growth', 'bullish', 'upgrade', 'buy']
  const negativeKeywords = ['fall', 'loss', 'decline', 'bearish', 'downgrade', 'sell', 'crash']
  
  const lowerText = text.toLowerCase()
  
  let score = 0
  positiveKeywords.forEach(kw => {
    if (lowerText.includes(kw)) score += 0.2
  })
  negativeKeywords.forEach(kw => {
    if (lowerText.includes(kw)) score -= 0.2
  })
  
  score = Math.max(-1, Math.min(1, score))
  
  return {
    score,
    label: score > 0.2 ? 'positive' : score < -0.2 ? 'negative' : 'neutral',
    confidence: Math.abs(score)
  }
}
```

---

## 8. Security & Compliance {#security-compliance}

### 8.1 Regulatory Requirements

#### RBI Guidelines
- **Data Localization**: All data must be stored in India
- **Audit Trail**: Complete audit log of all access
- **Encryption**: Data at rest and in transit
- **Access Control**: Role-based access

#### SEBI Regulations
- **No Market Manipulation**: No automated trading
- **Disclosure**: Clear disclosure of data usage
- **Privacy**: User consent for data access

#### DPDP Act 2023
- **Consent Management**: Explicit consent for broker access
- **Data Minimization**: Only collect necessary data
- **Right to Erasure**: Allow users to delete data
- **Data Portability**: Export functionality

### 8.2 Security Implementation

```typescript
// lib/security/encryption.ts

import crypto from 'crypto'

const ALGORITHM = 'aes-256-gcm'
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex')

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv)
  
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  
  const authTag = cipher.getAuthTag()
  
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`
}

export function decrypt(encryptedText: string): string {
  const [ivHex, authTagHex, encrypted] = encryptedText.split(':')
  
  const iv = Buffer.from(ivHex, 'hex')
  const authTag = Buffer.from(authTagHex, 'hex')
  
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv)
  decipher.setAuthTag(authTag)
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  
  return decrypted
}
```

### 8.3 Audit Logging

```typescript
// lib/audit/portfolio-logger.ts

export async function logPortfolioAccess(
  userId: string,
  action: string,
  details: any
) {
  await supabaseAdmin.from('audit_logs').insert({
    user_id: userId,
    action_type: `portfolio_${action}`,
    entity_type: 'portfolio',
    details: {
      ...details,
      timestamp: new Date().toISOString(),
      ip_address: '[REDACTED]',
      user_agent: '[REDACTED]'
    }
  })
}
```

---

## 9. API Endpoints {#api-endpoints}

### 9.1 Broker Connection

```
POST /api/brokers/connect
- Initiates OAuth flow for broker connection

GET /api/brokers/callback
- Handles OAuth callback

GET /api/brokers/connections
- Lists user's broker connections

DELETE /api/brokers/connections/[id]
- Disconnects broker

POST /api/brokers/sync
- Manually triggers portfolio sync
```

### 9.2 Portfolio

```
GET /api/portfolio/holdings
- Get current holdings

GET /api/portfolio/metrics
- Get portfolio analytics

GET /api/portfolio/performance
- Get historical performance

POST /api/portfolio/upload
- Upload CSV (Groww)
```

### 9.3 Credit-Portfolio

```
GET /api/credit-portfolio/correlation
- Get credit-portfolio correlation analysis

GET /api/credit-portfolio/risks
- Get combined risk metrics
```

### 9.4 Stock Sentiment

```
GET /api/stocks/[symbol]/news
- Get news for stock

GET /api/stocks/[symbol]/sentiment
- Get sentiment analysis
```

---

## 10. UI Components {#ui-components}

### 10.1 Portfolio Dashboard

```typescript
// app/(protected)/portfolio/page.tsx

export default function PortfolioPage() {
  return (
    <div className="space-y-6">
      <PortfolioSummary />
      <HoldingsTable />
      <SectorAllocation />
      <PerformanceChart />
    </div>
  )
}
```

### 10.2 Broker Connection UI

```typescript
// components/portfolio/broker-connect.tsx

export function BrokerConnect() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Connect Broker</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <Button onClick={() => connectZerodha()}>
            Connect Zerodha
          </Button>
          <Button onClick={() => uploadGrowwCSV()}>
            Upload Groww CSV
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
```

---

## 11. Implementation Phases {#implementation-phases}

### Phase 1: Foundation (Week 1-2)
- [ ] Database schema creation
- [ ] RLS policies setup
- [ ] Encryption utilities
- [ ] Basic API structure

### Phase 2: Zerodha Integration (Week 2-3)
- [ ] OAuth flow implementation
- [ ] Token management
- [ ] Holdings sync service
- [ ] API endpoints

### Phase 3: Groww CSV (Week 3-4)
- [ ] CSV parser
- [ ] Upload handler
- [ ] Data validation
- [ ] UI components

### Phase 4: Analytics (Week 4-5)
- [ ] Portfolio metrics calculator
- [ ] Performance tracking
- [ ] Sector analysis
- [ ] Risk metrics

### Phase 5: Credit Linkage (Week 5-6)
- [ ] Correlation analysis
- [ ] Risk overlay
- [ ] Recommendations engine
- [ ] UI integration

### Phase 6: News & Sentiment (Week 6-7)
- [ ] News fetcher
- [ ] Sentiment analysis
- [ ] Stock-level insights
- [ ] UI components

### Phase 7: Testing & Polish (Week 7-8)
- [ ] End-to-end testing
- [ ] Security audit
- [ ] Performance optimization
- [ ] Documentation

---

## 12. Testing Strategy {#testing-strategy}

### 12.1 Unit Tests
- Token encryption/decryption
- CSV parsing
- Metrics calculation
- Sentiment analysis

### 12.2 Integration Tests
- Zerodha API integration
- Database operations
- OAuth flow
- Sync service

### 12.3 Security Tests
- Token storage security
- RLS policy enforcement
- Encryption validation
- Audit logging

### 12.4 Compliance Tests
- Data localization
- Consent management
- Audit trail completeness
- Data deletion

---

## Environment Variables Required

```env
# Zerodha
ZERODHA_API_KEY=your_api_key
ZERODHA_API_SECRET=your_api_secret

# Encryption
ENCRYPTION_KEY=64_character_hex_string

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Cost Estimates

- **Zerodha Kite Connect**: ₹2,000/month
- **Additional Storage**: ~₹500/month (for historical data)
- **Total**: ~₹2,500/month

---

## Compliance Checklist

- [ ] RBI data localization compliance
- [ ] SEBI disclosure requirements
- [ ] DPDP Act consent management
- [ ] Audit trail implementation
- [ ] Data encryption (at rest & transit)
- [ ] Right to erasure implementation
- [ ] Data portability (export feature)
- [ ] Privacy policy update
- [ ] Terms of service update

---

## Next Steps

1. Review and approve implementation plan
2. Set up Zerodha Kite Connect account
3. Generate encryption keys
4. Create database migrations
5. Begin Phase 1 implementation

---

**Document Version**: 1.0  
**Last Updated**: February 24, 2026  
**Status**: Ready for Implementation
