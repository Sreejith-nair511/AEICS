'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useTheme } from '@/hooks/use-theme'
import { useUser } from '@clerk/nextjs'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, XCircle, AlertCircle, ArrowRightLeft, Building2, TrendingUp, Moon, Sun, Monitor } from 'lucide-react'
import { Slider } from '@/components/ui/slider'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { user } = useUser()
  const [riskTolerance, setRiskTolerance] = useState('5.0')
  const [capitalCost, setCapitalCost] = useState('12.0')
  const [baseRate, setBaseRate] = useState('8.5')
  const [regulatoryBuffer, setRegulatoryBuffer] = useState('2.5')
  
  // Currency converter state
  const [amount, setAmount] = useState('100000')
  const [fromCurrency, setFromCurrency] = useState('INR')
  const [toCurrency, setToCurrency] = useState('USD')
  
  // Portfolio companies state
  const [selectedCompanies, setSelectedCompanies] = useState([
    { name: 'Reliance Industries', symbol: 'RELIANCE', allocation: '15%' },
    { name: 'HDFC Bank', symbol: 'HDFCBANK', allocation: '12%' },
    { name: 'Infosys', symbol: 'INFY', allocation: '10%' },
    { name: 'TCS', symbol: 'TCS', allocation: '10%' },
    { name: 'ICICI Bank', symbol: 'ICICIBANK', allocation: '8%' },
  ])
  
  // Exchange rates (mock)
  const exchangeRates: Record<string, number> = {
    INR: 1,
    USD: 0.012,
    EUR: 0.011,
    GBP: 0.0095,
    JPY: 1.85,
    SGD: 0.016,
    AED: 0.044,
  }
  
  const convertCurrency = () => {
    const amountNum = parseFloat(amount) || 0
    const inrAmount = fromCurrency === 'INR' ? amountNum : amountNum / exchangeRates[fromCurrency]
    const result = fromCurrency === toCurrency ? amountNum : inrAmount * exchangeRates[toCurrency]
    return result.toFixed(2)
  }
  
  const indianCompanies = [
    { name: 'Reliance Industries', symbol: 'RELIANCE.NS', sector: 'Energy' },
    { name: 'Tata Consultancy Services', symbol: 'TCS.NS', sector: 'IT' },
    { name: 'HDFC Bank', symbol: 'HDFCBANK.NS', sector: 'Banking' },
    { name: 'Infosys', symbol: 'INFY.NS', sector: 'IT' },
    { name: 'ICICI Bank', symbol: 'ICICIBANK.NS', sector: 'Banking' },
    { name: 'Bharti Airtel', symbol: 'BHARTIARTL.NS', sector: 'Telecom' },
    { name: 'State Bank of India', symbol: 'SBIN.NS', sector: 'Banking' },
    { name: 'Larsen & Toubro', symbol: 'LT.NS', sector: 'Infrastructure' },
    { name: 'Asian Paints', symbol: 'ASIANPAINT.NS', sector: 'FMCG' },
    { name: 'Maruti Suzuki', symbol: 'MARUTI.NS', sector: 'Automotive' },
  ]

  return (
    <div className="p-4 md:p-8 space-y-6 overflow-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Settings</h1>
        <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2">
          System Configuration & Preferences
        </p>
      </div>

      <Tabs defaultValue="user" className="space-y-6">
        <TabsList className="bg-secondary grid grid-cols-3 md:grid-cols-7 h-auto">
          <TabsTrigger value="user" className="text-xs">User</TabsTrigger>
          <TabsTrigger value="organization" className="text-xs">Organization</TabsTrigger>
          <TabsTrigger value="model" className="text-xs">Model</TabsTrigger>
          <TabsTrigger value="integrations" className="text-xs">API</TabsTrigger>
          <TabsTrigger value="portfolio" className="text-xs">Portfolio</TabsTrigger>
          <TabsTrigger value="converter" className="text-xs">Converter</TabsTrigger>
          <TabsTrigger value="audit" className="text-xs">Audit</TabsTrigger>
        </TabsList>

        {/* User Settings */}
        <TabsContent value="user" className="space-y-6">
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Profile Information</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Full Name</Label>
                <Input 
                  value={user?.fullName || ''} 
                  disabled 
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Email</Label>
                <Input 
                  value={user?.primaryEmailAddress?.emailAddress || ''} 
                  disabled 
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Role</Label>
                <Input 
                  value={(user?.publicMetadata?.role as string) || 'viewer'} 
                  disabled 
                  className="mt-1"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Appearance</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Theme Mode</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <Button
                    variant={theme === 'light' ? 'default' : 'outline'}
                    className="flex flex-col items-center gap-2 h-auto py-4"
                    onClick={() => setTheme('light')}
                  >
                    <Sun className="w-6 h-6" />
                    <span className="text-xs">Light</span>
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'default' : 'outline'}
                    className="flex flex-col items-center gap-2 h-auto py-4"
                    onClick={() => setTheme('dark')}
                  >
                    <Moon className="w-6 h-6" />
                    <span className="text-xs">Dark</span>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Choose your preferred color scheme
                </p>
              </div>
              <div>
                <Label className="text-xs">Accent Color</Label>
                <Select defaultValue="blue">
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blue">Blue (Default)</SelectItem>
                    <SelectItem value="green">Green</SelectItem>
                    <SelectItem value="purple">Purple</SelectItem>
                    <SelectItem value="orange">Orange</SelectItem>
                    <SelectItem value="red">Red</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Language & Region</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Language</Label>
                <Select defaultValue="en">
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">हिन्दी (Hindi)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Currency Format</Label>
                <Select defaultValue="inr">
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inr">Indian Rupees (₹)</SelectItem>
                    <SelectItem value="usd">US Dollars ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Organization Settings */}
        <TabsContent value="organization" className="space-y-6">
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Risk Parameters</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Risk Tolerance Threshold (%)</Label>
                <Input 
                  type="number" 
                  value={riskTolerance}
                  onChange={(e) => setRiskTolerance(e.target.value)}
                  className="mt-1"
                  step="0.1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Maximum acceptable PD for standard approval
                </p>
              </div>
              <div>
                <Label className="text-xs">Capital Cost (%)</Label>
                <Input 
                  type="number" 
                  value={capitalCost}
                  onChange={(e) => setCapitalCost(e.target.value)}
                  className="mt-1"
                  step="0.1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Cost of capital for limit optimization
                </p>
              </div>
              <div>
                <Label className="text-xs">Base Interest Rate (%)</Label>
                <Input 
                  type="number" 
                  value={baseRate}
                  onChange={(e) => setBaseRate(e.target.value)}
                  className="mt-1"
                  step="0.1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Base rate for risk premium calculation
                </p>
              </div>
              <div>
                <Label className="text-xs">Regulatory Buffer (%)</Label>
                <Input 
                  type="number" 
                  value={regulatoryBuffer}
                  onChange={(e) => setRegulatoryBuffer(e.target.value)}
                  className="mt-1"
                  step="0.1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Additional buffer for RBI compliance
                </p>
              </div>
            </div>
            <Button className="mt-6 w-full md:w-auto">Save Risk Parameters</Button>
          </Card>

          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Workflow Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs">Require Dual Approval</Label>
                  <p className="text-xs text-muted-foreground">
                    Loans above ₹50Cr require two underwriters
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs">Auto-generate CAM</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically generate CAM after underwriting
                  </p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs">Enable AI Copilot</Label>
                  <p className="text-xs text-muted-foreground">
                    Show AI assistance panel in borrower details
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Model Configuration */}
        <TabsContent value="model" className="space-y-6">
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Risk Model Settings</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Active Model Version</Label>
                <Select defaultValue="v2.1">
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="v2.1">v2.1 (Current)</SelectItem>
                    <SelectItem value="v2.0">v2.0 (Legacy)</SelectItem>
                    <SelectItem value="v1.5">v1.5 (Archived)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">PD Threshold Mapping</Label>
                <div className="mt-2 space-y-2 text-xs">
                  <div className="flex justify-between p-2 bg-secondary rounded">
                    <span>AAA</span>
                    <span className="font-mono">0.0% - 0.5%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-secondary rounded">
                    <span>AA</span>
                    <span className="font-mono">0.5% - 1.5%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-secondary rounded">
                    <span>A</span>
                    <span className="font-mono">1.5% - 3.0%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-secondary rounded">
                    <span>BBB</span>
                    <span className="font-mono">3.0% - 5.0%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-secondary rounded">
                    <span>BB</span>
                    <span className="font-mono">5.0% - 10.0%</span>
                  </div>
                  <div className="flex justify-between p-2 bg-secondary rounded">
                    <span>B</span>
                    <span className="font-mono">10.0% - 20.0%</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Feature Weights</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span>Leverage Ratio</span>
                <span className="font-mono">0.80</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Debt/Equity</span>
                <span className="font-mono">0.60</span>
              </div>
              <div className="flex items-center justify-between">
                <span>DSCR</span>
                <span className="font-mono">3.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span>EBITDA Margin</span>
                <span className="font-mono">0.30</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Cash Flow</span>
                <span className="font-mono">10.00</span>
              </div>
            </div>
            <Button variant="outline" className="mt-4 w-full" size="sm">
              Customize Weights (Admin Only)
            </Button>
          </Card>
        </TabsContent>

        {/* API Integrations */}
        <TabsContent value="integrations" className="space-y-6">
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Integration Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-secondary rounded">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                  <div>
                    <p className="text-sm font-medium">Groq API</p>
                    <p className="text-xs text-muted-foreground">AI Copilot & CAM Generation</p>
                  </div>
                </div>
                <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30">
                  Connected
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-secondary rounded">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                  <div>
                    <p className="text-sm font-medium">Supabase</p>
                    <p className="text-xs text-muted-foreground">Database & Storage</p>
                  </div>
                </div>
                <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30">
                  Connected
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-secondary rounded">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                  <div>
                    <p className="text-sm font-medium">Clerk Auth</p>
                    <p className="text-xs text-muted-foreground">Authentication & RBAC</p>
                  </div>
                </div>
                <Badge variant="outline" className="bg-accent/10 text-accent border-accent/30">
                  Connected
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-secondary rounded">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  <div>
                    <p className="text-sm font-medium">Document Parser</p>
                    <p className="text-xs text-muted-foreground">PDF Extraction Pipeline</p>
                  </div>
                </div>
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30">
                  Pending Setup
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">API Keys</h3>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Groq API Key</Label>
                <Input 
                  type="password" 
                  value="gsk_pm8y••••••••••••••••••••••••••••••••" 
                  disabled 
                  className="mt-1 font-mono text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Supabase Service Key</Label>
                <Input 
                  type="password" 
                  value="eyJhbGci••••••••••••••••••••••••••••••••" 
                  disabled 
                  className="mt-1 font-mono text-xs"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                API keys are securely stored and cannot be viewed after setup
              </p>
            </div>
          </Card>
        </TabsContent>

        {/* Portfolio Companies */}
        <TabsContent value="portfolio" className="space-y-6">
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Indian Portfolio Companies</h3>
            <p className="text-xs text-muted-foreground mb-4">
              Configure your portfolio holdings with Indian companies for real-time monitoring
            </p>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {indianCompanies.map((company) => (
                  <div
                    key={company.symbol}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-secondary/50 cursor-pointer transition-colors"
                    onClick={() => {
                      if (!selectedCompanies.find(c => c.symbol === company.symbol)) {
                        setSelectedCompanies([...selectedCompanies, { ...company, allocation: '5%' }])
                      }
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{company.name}</p>
                        <p className="text-xs text-muted-foreground">{company.sector} • {company.symbol}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30">
                      Add
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </Card>
          
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Current Holdings</h3>
            <div className="space-y-3">
              {selectedCompanies.map((company, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium">{company.name}</p>
                      <p className="text-xs text-muted-foreground">{company.symbol}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      value={company.allocation}
                      onChange={(e) => {
                        const updated = [...selectedCompanies]
                        updated[idx].allocation = e.target.value
                        setSelectedCompanies(updated)
                      }}
                      className="w-20 text-xs"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedCompanies(selectedCompanies.filter((_, i) => i !== idx))
                      }}
                    >
                      <XCircle className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <p className="text-sm font-medium">Total Allocation</p>
                <Badge variant="outline">
                  {selectedCompanies.reduce((sum, c) => sum + parseFloat(c.allocation), 0).toFixed(0)}%
                </Badge>
              </div>
            </div>
          </Card>
        </TabsContent>
        
        {/* Currency Converter */}
        <TabsContent value="converter" className="space-y-6">
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4" />
              Currency Converter
            </h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Amount</Label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1"
                  placeholder="Enter amount"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">From Currency</Label>
                  <Select value={fromCurrency} onValueChange={setFromCurrency}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">🇮🇳 Indian Rupee (₹)</SelectItem>
                      <SelectItem value="USD">🇺🇸 US Dollar ($)</SelectItem>
                      <SelectItem value="EUR">🇪🇺 Euro (€)</SelectItem>
                      <SelectItem value="GBP">🇬🇧 British Pound (£)</SelectItem>
                      <SelectItem value="JPY">🇯🇵 Japanese Yen (¥)</SelectItem>
                      <SelectItem value="SGD">🇸🇬 Singapore Dollar (S$)</SelectItem>
                      <SelectItem value="AED">🇦🇪 UAE Dirham (د.إ)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-xs">To Currency</Label>
                  <Select value={toCurrency} onValueChange={setToCurrency}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">🇮🇳 Indian Rupee (₹)</SelectItem>
                      <SelectItem value="USD">🇺🇸 US Dollar ($)</SelectItem>
                      <SelectItem value="EUR">🇪🇺 Euro (€)</SelectItem>
                      <SelectItem value="GBP">🇬🇧 British Pound (£)</SelectItem>
                      <SelectItem value="JPY">🇯🇵 Japanese Yen (¥)</SelectItem>
                      <SelectItem value="SGD">🇸🇬 Singapore Dollar (S$)</SelectItem>
                      <SelectItem value="AED">🇦🇪 UAE Dirham (د.إ)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg border">
                <div className="text-center space-y-2">
                  <p className="text-xs text-muted-foreground">Converted Amount</p>
                  <p className="text-2xl font-bold">
                    {toCurrency === 'INR' ? '₹' : '$'}{convertCurrency()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    1 {fromCurrency} = {(exchangeRates[toCurrency] / exchangeRates[fromCurrency]).toFixed(4)} {toCurrency}
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <h4 className="text-xs font-semibold mb-2">Exchange Rate Reference</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">1 USD</p>
                    <p className="font-medium">₹83.50</p>
                  </div>
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">1 EUR</p>
                    <p className="font-medium">₹90.25</p>
                  </div>
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">1 GBP</p>
                    <p className="font-medium">₹105.80</p>
                  </div>
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">1 AED</p>
                    <p className="font-medium">₹22.75</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Audit Logs */}
        <TabsContent value="audit" className="space-y-6">
          <Card className="p-4 md:p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Recent Activity</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 bg-secondary rounded">
                <div>
                  <p className="font-medium">Underwriting Assessment</p>
                  <p className="text-muted-foreground">TechVenture Corp • PD: 1.2%</p>
                </div>
                <span className="text-muted-foreground">2 mins ago</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-secondary rounded">
                <div>
                  <p className="font-medium">CAM Generation</p>
                  <p className="text-muted-foreground">RetailChain Inc • Approved</p>
                </div>
                <span className="text-muted-foreground">15 mins ago</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-secondary rounded">
                <div>
                  <p className="font-medium">Stress Test</p>
                  <p className="text-muted-foreground">HealthServe Solutions • Severe Recession</p>
                </div>
                <span className="text-muted-foreground">1 hour ago</span>
              </div>
            </div>
            <Button variant="outline" className="mt-4 w-full" size="sm">
              View Full Audit Log
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
