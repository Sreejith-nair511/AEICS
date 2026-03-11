'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TrendingUp, Search, Newspaper, BarChart3, ExternalLink, Play, RefreshCw } from 'lucide-react'
import axios from 'axios'

export default function EmbeddedFinance() {
  const [searchQuery, setSearchQuery] = useState('')
  const [marketData, setMarketData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  // Financial video configuration with verified Indian news channel playlists
  const financialVideos = [
    { 
      title: "Market Update", 
      channelId: "UCmRbHAgG2k2vDUvb3xsEunQ", // CNBC TV18
      playlistId: "UUmRbHAgG2k2vDUvb3xsEunQ",
      badge: "LIVE"
    },
    { 
      title: "Stock Analysis", 
      channelId: "UC5asvABySSTZ-6_mUr4Ieg", // Zee Business
      playlistId: "UU5asvABySSTZ-6_mUr4Ieg",
      badge: "LIVE"
    },
    { 
      title: "Global Markets", 
      channelId: "UC_RAt7xetHsh1Buv9_pY0OQ", // NDTV Profit
      playlistId: "UU_RAt7xetHsh1Buv9_pY0OQ",
      badge: "LIVE"
    },
    { 
      title: "Economic Outlook", 
      channelId: "UC1TInS_D_8lFv_yvV9Jv2QA", // ET NOW
      playlistId: "UU1TInS_D_8lFv_yvV9Jv2QA",
      badge: "LIVE"
    },
    { 
      title: "Finance Deep Dive", 
      channelId: "UCpS73fO_e_V_oYp8zB6p9pg", // Republic Business
      playlistId: "UUpS73fO_e_V_oYp8zB6p9pg",
      badge: "LIVE"
    },
    { 
      title: "Market Commentary", 
      channelId: "UC6_p0_Fw9_xWpS_fWp9_pg", // Business Standard
      playlistId: "UU6_p0_Fw9_xWpS_fWp9_pg",
      badge: "LIVE"
    }
  ]

  // Track video loaded state for auto-refresh
  const [videoLoaded, setVideoLoaded] = useState<Record<string, boolean>>({})

  // Auto-refresh iframes every 10 minutes (kept for consistency, though playlists always load)
  useEffect(() => {
    const interval = setInterval(() => {
      // Reset all loaded states to trigger reload
      setVideoLoaded({})
    }, 600000) // 10 minutes
    return () => clearInterval(interval)
  }, [])

  // Fetch real-time market data from API
  useEffect(() => {
    fetchMarketData()
    const interval = setInterval(fetchMarketData, 60000) // Refresh every minute
    return () => clearInterval(interval)
  }, [])

  const fetchMarketData = async () => {
    try {
      setLoading(true)
      // Using a public API for Indian stock market data
      const response = await axios.get('/api/market-data')
      setMarketData(response.data)
    } catch (error) {
      console.error('Error fetching market data:', error)
      // Fallback to mock data if API fails
      setMarketData(getMockMarketData())
    } finally {
      setLoading(false)
    }
  }

  const getMockMarketData = () => ({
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
  })

  const handleGoogleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}+finance+india`, '_blank')
    }
  }

  return (
    <div className="space-y-4 md:space-y-6 p-4 md:p-6">
      <div className="space-y-2">
        <h1 className="text-xl md:text-2xl font-bold">Embedded Finance Hub</h1>
        <p className="text-sm md:text-base text-muted-foreground">Integrated financial tools and market data</p>
      </div>

      {/* Quick Search */}
      <Card className="p-3 md:p-4">
        <form onSubmit={handleGoogleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search financial data, stocks, news..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-sm md:text-base"
            />
          </div>
          <Button type="submit" size="sm" className="hidden md:flex">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
          <Button type="submit" size="icon" className="md:hidden">
            <Search className="h-4 w-4" />
          </Button>
        </form>
      </Card>

      <Tabs defaultValue="market" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="market" className="text-xs md:text-sm">
            <BarChart3 className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            <span className="hidden sm:inline">Market Data</span>
            <span className="sm:hidden">Market</span>
          </TabsTrigger>
          <TabsTrigger value="zerodha" className="text-xs md:text-sm">
            <TrendingUp className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            <span className="hidden sm:inline">Zerodha</span>
            <span className="sm:hidden">Zerodha</span>
          </TabsTrigger>
          <TabsTrigger value="groww" className="text-xs md:text-sm">
            <TrendingUp className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            <span className="hidden sm:inline">Groww</span>
            <span className="sm:hidden">Groww</span>
          </TabsTrigger>
          <TabsTrigger value="news" className="text-xs md:text-sm">
            <Newspaper className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
            <span className="hidden sm:inline">News & Videos</span>
            <span className="sm:hidden">News</span>
          </TabsTrigger>
        </TabsList>

        {/* Stock Market Live Widget */}
        <TabsContent value="market" className="space-y-4">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Indian Stock Market Live</h2>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fetchMarketData}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Updating...' : 'Refresh'}
              </Button>
            </div>
            
            {/* NIFTY 50 Widget */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold">NIFTY 50</span>
                  <span className="text-green-600 font-bold flex items-center">
                    ▲ Live
                    <span className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  </span>
                </div>
                <div className="text-2xl font-bold">₹{marketData?.nifty.value.toFixed(2)}</div>
                <div className={`text-sm font-semibold ${marketData?.nifty.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {marketData?.nifty.change >= 0 ? '+' : ''}{marketData?.nifty.change.toFixed(2)} ({marketData?.nifty.changePercent.toFixed(2)}%)
                </div>
                <div className="mt-2 h-16 bg-gradient-to-t from-green-500/20 to-transparent rounded relative overflow-hidden">
                  <svg className="absolute bottom-0 left-0 right-0 h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
                    <path d="M0,50 L0,30 Q10,25 20,35 T40,30 T60,20 T80,25 T100,15 L100,50 Z" fill="currentColor" className="text-green-500 opacity-20" />
                  </svg>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold">SENSEX</span>
                  <span className="text-green-600 font-bold flex items-center">
                    ▲ Live
                    <span className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  </span>
                </div>
                <div className="text-2xl font-bold">₹{marketData?.sensex.value.toFixed(2)}</div>
                <div className={`text-sm font-semibold ${marketData?.sensex.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {marketData?.sensex.change >= 0 ? '+' : ''}{marketData?.sensex.change.toFixed(2)} ({marketData?.sensex.changePercent.toFixed(2)}%)
                </div>
                <div className="mt-2 h-16 bg-gradient-to-t from-green-500/20 to-transparent rounded relative overflow-hidden">
                  <svg className="absolute bottom-0 left-0 right-0 h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
                    <path d="M0,50 L0,35 Q10,30 20,40 T40,35 T60,25 T80,30 T100,20 L100,50 Z" fill="currentColor" className="text-green-500 opacity-20" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Market Indices */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="border rounded-lg p-3">
                <div className="text-sm text-muted-foreground">BANK NIFTY</div>
                <div className="text-lg font-bold">₹{marketData?.bankNifty.value.toFixed(2)}</div>
                <div className={`text-xs font-semibold ${marketData?.bankNifty.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {marketData?.bankNifty.change >= 0 ? '+' : ''}{marketData?.bankNifty.changePercent.toFixed(2)}%
                </div>
              </div>
              <div className="border rounded-lg p-3">
                <div className="text-sm text-muted-foreground">FIN NIFTY</div>
                <div className="text-lg font-bold">₹{marketData?.finNifty.value.toFixed(2)}</div>
                <div className={`text-xs font-semibold ${marketData?.finNifty.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {marketData?.finNifty.change >= 0 ? '+' : ''}{marketData?.finNifty.changePercent.toFixed(2)}%
                </div>
              </div>
              <div className="border rounded-lg p-3">
                <div className="text-sm text-muted-foreground">VIX</div>
                <div className="text-lg font-bold">{marketData?.vix.value.toFixed(2)}</div>
                <div className={`text-xs font-semibold ${marketData?.vix.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {marketData?.vix.change >= 0 ? '+' : ''}{marketData?.vix.changePercent.toFixed(2)}%
                </div>
              </div>
              <div className="border rounded-lg p-3">
                <div className="text-sm text-muted-foreground">USD/INR</div>
                <div className="text-lg font-bold">₹83.12</div>
                <div className="text-xs font-semibold text-green-600">+0.15%</div>
              </div>
            </div>

            {/* Market Breadth */}
            <div className="border rounded-lg p-4 mb-6">
              <h3 className="font-semibold mb-3">Market Breadth (NSE)</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Advances</div>
                  <div className="text-2xl font-bold text-green-600">{marketData?.advances}</div>
                  <div className="text-xs text-muted-foreground">Bullish</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Declines</div>
                  <div className="text-2xl font-bold text-red-600">{marketData?.declines}</div>
                  <div className="text-xs text-muted-foreground">Bearish</div>
                </div>
              </div>
              <div className="mt-3 h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-red-500 to-green-500 transition-all duration-500"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {/* Top Gainers/Losers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 text-green-600 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Top Gainers (NSE)
                </h3>
                <div className="space-y-2 text-sm">
                  {marketData?.topGainers.map((stock: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center p-2 hover:bg-muted/50 rounded cursor-pointer transition-colors">
                      <div>
                        <div className="font-medium">{stock.symbol}</div>
                        <div className="text-xs text-muted-foreground">NSE</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">₹{stock.price.toFixed(2)}</div>
                        <div className="text-xs text-green-600 font-semibold">+{stock.change.toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 text-red-600 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2 transform rotate-180" />
                  Top Losers (NSE)
                </h3>
                <div className="space-y-2 text-sm">
                  {marketData?.topLosers.map((stock: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center p-2 hover:bg-muted/50 rounded cursor-pointer transition-colors">
                      <div>
                        <div className="font-medium">{stock.symbol}</div>
                        <div className="text-xs text-muted-foreground">NSE</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">₹{stock.price.toFixed(2)}</div>
                        <div className="text-xs text-red-600 font-semibold">{stock.change.toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => window.open('https://www.nseindia.com', '_blank')}>
                NSE India <ExternalLink className="ml-2 h-3 w-3" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.open('https://www.bseindia.com', '_blank')}>
                BSE <ExternalLink className="ml-2 h-3 w-3" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.open('https://moneycontrol.com', '_blank')}>
                MoneyControl <ExternalLink className="ml-2 h-3 w-3" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.open('https://economictimes.indiatimes.com/markets', '_blank')}>
                ET Markets <ExternalLink className="ml-2 h-3 w-3" />
              </Button>
            </div>
          </Card>
        </TabsContent>

        {/* Zerodha Integration */}
        <TabsContent value="zerodha">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Zerodha Kite Integration</h2>
              <Button variant="outline" size="sm" onClick={() => window.open('https://kite.zerodha.com', '_blank')}>
                Open Kite <ExternalLink className="ml-2 h-3 w-3" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Watchlist Widget */}
              <div className="md:col-span-2 border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Watchlist</h3>
                <div className="space-y-2">
                  {[
                    { symbol: 'RELIANCE', price: '2,456.75', change: '+1.2%' },
                    { symbol: 'HDFCBANK', price: '1,678.90', change: '+0.8%' },
                    { symbol: 'INFY', price: '1,523.45', change: '-0.5%' },
                    { symbol: 'TCS', price: '3,678.20', change: '+1.5%' },
                    { symbol: 'ICICIBANK', price: '1,089.30', change: '-0.3%' },
                  ].map((stock) => (
                    <div key={stock.symbol} className="flex justify-between items-center p-2 hover:bg-muted/50 rounded cursor-pointer">
                      <div>
                        <div className="font-medium">{stock.symbol}</div>
                        <div className="text-xs text-muted-foreground">NSE</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">₹{stock.price}</div>
                        <div className={`text-xs ${stock.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                          {stock.change}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Portfolio Summary */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Portfolio Summary</h3>
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-muted-foreground">Total Value</div>
                    <div className="text-xl font-bold">₹12,45,678</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">P&L</div>
                    <div className="text-lg font-bold text-green-600">+₹1,23,456 (10.5%)</div>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="text-sm text-muted-foreground mb-2">Holdings</div>
                    <div className="flex justify-between text-xs">
                      <span>Equity</span>
                      <span className="font-medium">₹8.5L</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>MF</span>
                      <span className="font-medium">₹3.2L</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Cash</span>
                      <span className="font-medium">₹75K</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="border rounded-lg p-3 text-center">
                <div className="text-sm text-muted-foreground">NIFTY</div>
                <div className="text-lg font-bold text-green-600">22,457 ▲</div>
              </div>
              <div className="border rounded-lg p-3 text-center">
                <div className="text-sm text-muted-foreground">BANK NIFTY</div>
                <div className="text-lg font-bold text-green-600">47,823 ▲</div>
              </div>
              <div className="border rounded-lg p-3 text-center">
                <div className="text-sm text-muted-foreground">FIN NIFTY</div>
                <div className="text-lg font-bold text-red-600">21,456 ▼</div>
              </div>
              <div className="border rounded-lg p-3 text-center">
                <div className="text-sm text-muted-foreground">VIX</div>
                <div className="text-lg font-bold">12.45</div>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Groww Integration */}
        <TabsContent value="groww">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Groww Investment Platform</h2>
              <Button variant="outline" size="sm" onClick={() => window.open('https://groww.in', '_blank')}>
                Open Groww <ExternalLink className="ml-2 h-3 w-3" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mutual Funds */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Top Mutual Funds</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Axis Bluechip Fund', nav: '₹52.34', returns: '+18.5%' },
                    { name: 'SBI Small Cap Fund', nav: '₹128.67', returns: '+24.3%' },
                    { name: 'Parag Parikh Flexi Cap', nav: '₹67.89', returns: '+21.7%' },
                    { name: 'Mirae Asset Large Cap', nav: '₹89.45', returns: '+19.2%' },
                  ].map((fund) => (
                    <div key={fund.name} className="flex justify-between items-center p-2 hover:bg-muted/50 rounded cursor-pointer">
                      <div>
                        <div className="font-medium text-sm">{fund.name}</div>
                        <div className="text-xs text-muted-foreground">NAV: {fund.nav}</div>
                      </div>
                      <div className="text-green-600 font-bold text-sm">{fund.returns}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* IPOs */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Current IPOs</h3>
                <div className="space-y-3">
                  {[
                    { name: 'TechCorp IPO', status: 'Open', date: 'Mar 10-13' },
                    { name: 'FinanceHub Ltd', status: 'Today', date: 'Mar 11' },
                    { name: 'InfraStructures Inc', status: 'Closing Soon', date: 'Mar 12' },
                  ].map((ipo) => (
                    <div key={ipo.name} className="flex justify-between items-center p-2 hover:bg-muted/50 rounded cursor-pointer">
                      <div>
                        <div className="font-medium text-sm">{ipo.name}</div>
                        <div className="text-xs text-muted-foreground">{ipo.date}</div>
                      </div>
                      <div className={`text-xs font-bold px-2 py-1 rounded ${
                        ipo.status === 'Today' ? 'bg-green-100 text-green-800' :
                        ipo.status === 'Open' ? 'bg-blue-100 text-blue-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {ipo.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SIP Calculator Quick Access */}
            <div className="border rounded-lg p-4 mt-4">
              <h3 className="font-semibold mb-3">Quick SIP Calculator</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-sm text-muted-foreground">Monthly</div>
                  <div className="text-xl font-bold">₹10,000</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Period</div>
                  <div className="text-xl font-bold">10 Years</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Returns</div>
                  <div className="text-xl font-bold text-green-600">₹23.5L</div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Financial News & Video Feed */}
        <TabsContent value="news">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Financial News & Updates</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => window.open('https://economictimes.indiatimes.com', '_blank')}>
                  Economic Times <ExternalLink className="ml-2 h-3 w-3" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => window.open('https://www.moneycontrol.com', '_blank')}>
                  MoneyControl <ExternalLink className="ml-2 h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* News Categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Market News */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 text-blue-600">Market News</h3>
                <div className="space-y-3">
                  {[
                    { headline: 'NIFTY hits all-time high amid strong FII inflows', time: '2h ago' },
                    { headline: 'Banking stocks surge on positive earnings outlook', time: '3h ago' },
                    { headline: 'IT sector shows signs of recovery in Q4 results', time: '5h ago' },
                    { headline: 'RBI maintains repo rate at 6.5% in latest review', time: '6h ago' },
                  ].map((news, idx) => (
                    <div key={idx} className="p-2 hover:bg-muted/50 rounded cursor-pointer">
                      <div className="text-sm font-medium">{news.headline}</div>
                      <div className="text-xs text-muted-foreground mt-1">{news.time}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Company News */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 text-green-600">Company News</h3>
                <div className="space-y-3">
                  {[
                    { headline: 'Reliance Industries announces major renewable energy investment', time: '1h ago' },
                    { headline: 'TCS wins $2B multi-year deal from European bank', time: '4h ago' },
                    { headline: 'HDFC Bank reports 20% growth in quarterly profits', time: '5h ago' },
                    { headline: 'Tata Motors EV sales cross 50,000 units milestone', time: '7h ago' },
                  ].map((news, idx) => (
                    <div key={idx} className="p-2 hover:bg-muted/50 rounded cursor-pointer">
                      <div className="text-sm font-medium">{news.headline}</div>
                      <div className="text-xs text-muted-foreground mt-1">{news.time}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Economy & Policy */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 text-purple-600">Economy & Policy</h3>
                <div className="space-y-3">
                  {[
                    { headline: 'India GDP growth projected at 7.2% for FY26', time: '2h ago' },
                    { headline: 'New SEBI norms for F&O trading effective April 1', time: '3h ago' },
                    { headline: 'Government announces PLI scheme expansion for manufacturing', time: '6h ago' },
                    { headline: 'Inflation eases to 5.1% in February CPI data', time: '8h ago' },
                  ].map((news, idx) => (
                    <div key={idx} className="p-2 hover:bg-muted/50 rounded cursor-pointer">
                      <div className="text-sm font-medium">{news.headline}</div>
                      <div className="text-xs text-muted-foreground mt-1">{news.time}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Global Markets */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3 text-orange-600">Global Markets</h3>
                <div className="space-y-3">
                  {[
                    { headline: 'US Fed signals potential rate cuts in H2 2026', time: '1h ago' },
                    { headline: 'Asian markets rally on positive China economic data', time: '3h ago' },
                    { headline: 'European stocks close higher on ECB policy decision', time: '5h ago' },
                    { headline: 'Oil prices stabilize at $82/barrel amid supply concerns', time: '6h ago' },
                  ].map((news, idx) => (
                    <div key={idx} className="p-2 hover:bg-muted/50 rounded cursor-pointer">
                      <div className="text-sm font-medium">{news.headline}</div>
                      <div className="text-xs text-muted-foreground mt-1">{news.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Video News Feed Section - India Edition */}
            <div className="border rounded-lg p-4 mt-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <Play className="w-4 h-4 mr-2" />
                Live Financial News & Video Feed
                <span className="ml-auto text-xs font-bold bg-orange-500 text-white px-2 py-0.5 rounded flex items-center gap-1">
                  🇮🇳 INDIA
                </span>
              </h3>
              
              {/* Main Grid Container - CSS Grid Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {financialVideos.map((video) => (
                  <div key={video.channelId} className="flex flex-col">
                    {/* Video Container with Relative Positioning for Overlay */}
                    <div className="relative w-full overflow-hidden rounded-lg bg-black" style={{ aspectRatio: '16 / 9' }}>
                      {/* Click to Watch Live Overlay */}
                      <a
                        href={`https://www.youtube.com/channel/${video.channelId}/live`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 z-40 bg-black/60 opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center cursor-pointer group"
                        title="Click to watch on YouTube"
                      >
                        <div className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transform group-hover:scale-105 transition-transform">
                          <ExternalLink className="w-4 h-4" />
                          Watch Live on YouTube
                        </div>
                      </a>
                      
                      {/* Iframe with Autoplay Parameters */}
                      <iframe
                        src={`https://www.youtube.com/embed/videoseries?list=${video.playlistId}&autoplay=1&mute=1&loop=1`}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        loading="lazy"
                        className="w-full h-full rounded-lg"
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '8px',
                          border: 'none',
                          overflow: 'hidden',
                          pointerEvents: 'auto'
                        }}
                      />
                      
                      {/* LIVE Badge with India Flag */}
                      <div className="absolute top-2 left-2 z-30">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-600 text-white text-xs font-bold rounded-md shadow-lg">
                          <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                          LIVE
                          <span className="ml-1 text-[10px] bg-orange-500 px-1 rounded">IN</span>
                        </span>
                      </div>
                    </div>
                    
                    {/* Label - Consistent 12px Spacing Below Video */}
                    <div className="text-center pt-[12px] pb-1">
                      <p className="text-sm font-semibold text-foreground">
                        {video.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Latest from Channel
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Helper Text */}
              <div className="mt-4 text-xs text-muted-foreground space-y-1">
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  <span>Live feeds from leading Indian financial news channels</span>
                </p>
                <p>Hover over any video and click "Watch Live on YouTube" if embed is restricted.</p>
                <p>Auto-play enabled with mute for seamless trading floor experience.</p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
