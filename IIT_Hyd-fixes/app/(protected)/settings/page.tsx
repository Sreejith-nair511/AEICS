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
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { user } = useUser()
  const [riskTolerance, setRiskTolerance] = useState('5.0')
  const [capitalCost, setCapitalCost] = useState('12.0')
  const [baseRate, setBaseRate] = useState('8.5')
  const [regulatoryBuffer, setRegulatoryBuffer] = useState('2.5')

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1>Settings</h1>
        <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2">
          System Configuration & Preferences
        </p>
      </div>

      <Tabs defaultValue="user" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="user">User Settings</TabsTrigger>
          <TabsTrigger value="organization">Organization</TabsTrigger>
          <TabsTrigger value="model">Model Configuration</TabsTrigger>
          <TabsTrigger value="integrations">API Integrations</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
        </TabsList>

        {/* User Settings */}
        <TabsContent value="user" className="space-y-6">
          <Card className="p-6">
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

          <Card className="p-6">
            <h3 className="text-sm font-semibold mb-4 uppercase tracking-widest">Appearance</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-xs">Theme</Label>
                <Select value={theme} onValueChange={(value: any) => setTheme(value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dark">Dark (Default)</SelectItem>
                    <SelectItem value="light">Light Institutional</SelectItem>
                    <SelectItem value="high-contrast">High Contrast</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Choose your preferred color scheme
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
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
          <Card className="p-6">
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
            <Button className="mt-6">Save Risk Parameters</Button>
          </Card>

          <Card className="p-6">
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
          <Card className="p-6">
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

          <Card className="p-6">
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
          <Card className="p-6">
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

          <Card className="p-6">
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

        {/* Audit Logs */}
        <TabsContent value="audit" className="space-y-6">
          <Card className="p-6">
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
