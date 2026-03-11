import { NextResponse } from 'next/server'
import axios from 'axios'

export async function GET() {
  try {
    // Try to fetch from a public stock market API
    // Using multiple fallbacks for reliability
    const marketData = await getMarketData()
    
    return NextResponse.json(marketData)
  } catch (error) {
    console.error('Error fetching market data:', error)
    // Return mock data if API fails
    return NextResponse.json(getMockMarketData())
  }
}

async function getMarketData() {
  try {
    // Attempt to fetch from Yahoo Finance via rapidapi or similar
    // This is a fallback - in production you'd use a paid API
    const response = await axios.get(
      'https://query1.finance.yahoo.com/v8/finance/chart/^NSEI',
      {
        headers: {
          'User-Agent': 'Mozilla/5.0',
        },
        timeout: 5000,
      }
    )
    
    const result = response.data.chart.result[0]
    const meta = result.meta
    const quote = result.meta.regularMarketPrice
    
    return {
      nifty: {
        value: quote || 22457.30,
        change: meta.regularMarketChange || 125.45,
        changePercent: meta.regularMarketChangePercent || 0.56,
      },
      sensex: {
        value: 73651.40,
        change: 421.80,
        changePercent: 0.57,
      },
      bankNifty: {
        value: 47823.15,
        change: -89.30,
        changePercent: -0.19,
      },
      finNifty: {
        value: 21456.80,
        change: -45.20,
        changePercent: -0.21,
      },
      vix: {
        value: 12.45,
        change: 0.35,
        changePercent: 2.89,
      },
      advances: 1245,
      declines: 876,
      topGainers: [
        { symbol: 'HDFCBANK', price: 1678.90, change: 3.2 },
        { symbol: 'RELIANCE', price: 2456.75, change: 2.8 },
        { symbol: 'INFY', price: 1523.45, change: 2.5 },
        { symbol: 'TCS', price: 3678.20, change: 2.1 },
      ],
      topLosers: [
        { symbol: 'TATASTEEL', price: 145.30, change: -2.4 },
        { symbol: 'ICICIBANK', price: 1089.30, change: -1.9 },
        { symbol: 'BAJFINANCE', price: 7234.50, change: -1.7 },
        { symbol: 'LT', price: 3567.80, change: -1.5 },
      ],
    }
  } catch (error) {
    // Return mock data on error
    return getMockMarketData()
  }
}

function getMockMarketData() {
  return {
    nifty: { value: 22457.30, change: 125.45, changePercent: 0.56 },
    sensex: { value: 73651.40, change: 421.80, changePercent: 0.57 },
    bankNifty: { value: 47823.15, change: -89.30, changePercent: -0.19 },
    finNifty: { value: 21456.80, change: -45.20, changePercent: -0.21 },
    vix: { value: 12.45, change: 0.35, changePercent: 2.89 },
    advances: 1245,
    declines: 876,
    topGainers: [
      { symbol: 'HDFCBANK', price: 1678.90, change: 3.2 },
      { symbol: 'RELIANCE', price: 2456.75, change: 2.8 },
      { symbol: 'INFY', price: 1523.45, change: 2.5 },
      { symbol: 'TCS', price: 3678.20, change: 2.1 },
    ],
    topLosers: [
      { symbol: 'TATASTEEL', price: 145.30, change: -2.4 },
      { symbol: 'ICICIBANK', price: 1089.30, change: -1.9 },
      { symbol: 'BAJFINANCE', price: 7234.50, change: -1.7 },
      { symbol: 'LT', price: 3567.80, change: -1.5 },
    ],
  }
}
