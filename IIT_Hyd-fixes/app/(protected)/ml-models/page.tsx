'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  AlertCircle, CheckCircle2, AlertTriangle, Activity,
  Download, Play, RefreshCw, Settings, Database,
  FileText, BarChart3, TrendingUp, TrendingDown, Info
} from 'lucide-react'
import { formatIndianCurrency } from '@/lib/indian-format'

interface ModelVersion {
  id: string
  version: string
  status: 'active' | 'deprecated' | 'archived'
  trainedAt: string
  accuracy: number
  pdAuc: number
  lgdAuc: number
  calibrationError: number
  features: string[]
  performanceMetrics: {
    pd: { accuracy: number; precision: number; recall: number; f1: number }
    lgd: { mae: number; rmse: number; r2: number }
  }
}

interface TrainingJob {
  id: string
  model: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  startedAt: string
  duration: string
  progress: number
}

export default function MLModelsPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedModel, setSelectedModel] = useState<ModelVersion | null>(null)

  const modelVersions: ModelVersion[] = [
    {
      id: 'v1',
      version: 'v2.1',
      status: 'active',
      trainedAt: '2026-02-15',
      accuracy: 87.5,
      pdAuc: 0.92,
      lgdAuc: 0.85,
      calibrationError: 0.03,
      features: ['Leverage Ratio', 'Debt/Equity', 'DSCR', 'EBITDA Margin', 'Cash Flow', 'Industry Risk'],
      performanceMetrics: {
        pd: { accuracy: 87.5, precision: 86.2, recall: 85.8, f1: 86.0 },
        lgd: { mae: 12.3, rmse: 15.8, r2: 0.72 }
      }
    },
    {
      id: 'vpe_fra',
      version: 'PhonePe Fraud Pipeline v2.0',
      status: 'active',
      trainedAt: '2026-03-01',
      accuracy: 94.2,
      pdAuc: 0.96,
      lgdAuc: 0.91,
      calibrationError: 0.015,
      features: ['UPI Transaction Frequency', 'Merchant Trust Score', 'Device Fingerprint', 'Velocity Checks', 'Geo-Velocity'],
      performanceMetrics: {
        pd: { accuracy: 94.2, precision: 92.1, recall: 96.5, f1: 94.2 },
        lgd: { mae: 4.5, rmse: 6.2, r2: 0.89 }
      }
    },
    {
      id: 'vib_cfa',
      version: 'Indian Bank Cash Flow Analyzer (HDFC/SBI/ICICI)',
      status: 'active',
      trainedAt: '2026-02-28',
      accuracy: 91.8,
      pdAuc: 0.93,
      lgdAuc: 0.88,
      calibrationError: 0.02,
      features: ['Average Bank Balance', 'Inward Remittance Stability', 'NEFT/RTGS Ratios', 'EMI Bounce Rate', 'Working Capital Utilization'],
      performanceMetrics: {
        pd: { accuracy: 91.8, precision: 90.5, recall: 92.1, f1: 91.3 },
        lgd: { mae: 8.9, rmse: 11.4, r2: 0.81 }
      }
    },
    {
      id: 'v2',
      version: 'v2.0',
      status: 'deprecated',
      trainedAt: '2026-01-10',
      accuracy: 85.2,
      pdAuc: 0.89,
      lgdAuc: 0.82,
      calibrationError: 0.05,
      features: ['Leverage Ratio', 'Debt/Equity', 'DSCR', 'EBITDA Margin', 'Cash Flow'],
      performanceMetrics: {
        pd: { accuracy: 85.2, precision: 84.1, recall: 83.5, f1: 83.8 },
        lgd: { mae: 13.8, rmse: 17.2, r2: 0.68 }
      }
    }
  ]

  const trainingJobs: TrainingJob[] = [
    { id: 't1', model: 'PD Model v2.1',  status: 'completed', startedAt: '2026-02-15 02:30', duration: '45m', progress: 100 },
    { id: 't2', model: 'LGD Model v2.1', status: 'completed', startedAt: '2026-02-15 03:15', duration: '32m', progress: 100 },
    { id: 't3', model: 'PD Model v2.2',  status: 'running',   startedAt: '2026-02-20 14:00', duration: '12m', progress: 65  },
    { id: 't4', model: 'EAD Model v1.0', status: 'pending',   startedAt: '2026-02-22 09:00', duration: '-',   progress: 0   },
  ]

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Live ML Models</h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-2">
            Train, evaluate, and deploy real-time credit risk models leveraging Indian Bank integrations and PhonePe data.
          </p>
        </div>
        <Button className="w-full sm:w-auto">
          <Play className="w-4 h-4 mr-2" />
          Train New Model
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="overflow-x-auto pb-2">
          <TabsList className="bg-secondary inline-flex min-w-full sm:min-w-0 h-9 items-center justify-start rounded-lg p-1 text-muted-foreground">
            <TabsTrigger value="overview"    className="whitespace-nowrap">Model Overview</TabsTrigger>
            <TabsTrigger value="training"    className="whitespace-nowrap">Training Jobs</TabsTrigger>
            <TabsTrigger value="features"    className="whitespace-nowrap">Feature Engineering</TabsTrigger>
            <TabsTrigger value="evaluation"  className="whitespace-nowrap">Model Evaluation</TabsTrigger>
            <TabsTrigger value="deployment"  className="whitespace-nowrap">Deployment</TabsTrigger>
          </TabsList>
        </div>

        {/* ── Overview ── */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-card border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">Active Models</p>
                  <p className="text-2xl font-bold text-foreground">3</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Total models in production</p>
            </Card>

            <Card className="bg-card border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Activity className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">Avg Accuracy</p>
                  <p className="text-2xl font-bold text-foreground">91.2%</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Across all active models</p>
            </Card>

            <Card className="bg-card border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <RefreshCw className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">Avg Calibration</p>
                  <p className="text-2xl font-bold text-foreground">0.04</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Lower is better</p>
            </Card>

            <Card className="bg-card border border-border p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Database className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest">Total Features</p>
                  <p className="text-2xl font-bold text-foreground">42</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Across all model versions</p>
            </Card>
          </div>

          {/* Model Versions list */}
          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Model Versions
            </h3>
            <div className="space-y-3">
              {modelVersions.map((model) => (
                <div
                  key={model.id}
                  onClick={() => setSelectedModel(selectedModel?.id === model.id ? null : model)}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedModel?.id === model.id
                      ? 'bg-primary/5 border-primary'
                      : 'bg-secondary/30 border-border hover:border-primary/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                        model.status === 'active'     ? 'bg-emerald-500/10' :
                        model.status === 'deprecated' ? 'bg-amber-500/10'   : 'bg-slate-500/10'
                      }`}>
                        <span className="font-mono font-bold text-xs px-1 text-center truncate w-full" title={model.version}>
                          {model.version.substring(0, 4)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate" title={model.version}>{model.version}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <Badge variant="outline" className={`text-xs ${
                            model.status === 'active'     ? 'border-emerald-500 text-emerald-500' :
                            model.status === 'deprecated' ? 'border-amber-500 text-amber-500'     : 'border-slate-500 text-slate-500'
                          }`}>
                            {model.status}
                          </Badge>
                          <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
                            Trained: {model.trainedAt}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="sm:text-right flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-border pt-2 sm:pt-0 mt-2 sm:mt-0">
                      <p className="text-xl md:text-2xl font-bold text-foreground">{model.accuracy}%</p>
                      <p className="text-[10px] md:text-xs text-muted-foreground">Accuracy</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground mb-1">PD AUC</p>
                      <p className="font-mono">{model.pdAuc}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">LGD AUC</p>
                      <p className="font-mono">{model.lgdAuc}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Calibration Error</p>
                      <p className="font-mono">{model.calibrationError}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Selected model detail panel */}
          {selectedModel && (
            <Card className="bg-card border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                  Model Details: {selectedModel.version}
                </h3>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export Model
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-medium mb-3">Performance Metrics</h4>
                  <div className="space-y-3">
                    {[
                      { label: 'PD Accuracy',  value: selectedModel.performanceMetrics.pd.accuracy, color: 'bg-emerald-500' },
                      { label: 'PD Precision', value: selectedModel.performanceMetrics.pd.precision, color: 'bg-blue-500'    },
                      { label: 'PD Recall',    value: selectedModel.performanceMetrics.pd.recall,    color: 'bg-purple-500'  },
                      { label: 'LGD R²',       value: selectedModel.performanceMetrics.lgd.r2 * 100, color: 'bg-amber-500'  },
                    ].map(({ label, value, color }) => (
                      <div key={label}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-mono">{value.toFixed(1)}{label === 'LGD R²' ? '' : '%'}</span>
                        </div>
                        <div className="h-2 bg-secondary rounded-full overflow-hidden">
                          <div className={`h-full ${color}`} style={{ width: `${value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-medium mb-3">Features Used</h4>
                  <div className="space-y-2">
                    {selectedModel.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-mono">{index + 1}</span>
                        </div>
                        <span className="text-muted-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </TabsContent>

        {/* ── Training Jobs ── */}
        <TabsContent value="training" className="space-y-6">
          <Card className="bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                Training Jobs
              </h3>
              <Button size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
            <div className="space-y-3">
              {trainingJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      job.status === 'completed' ? 'bg-emerald-500/10' :
                      job.status === 'running'   ? 'bg-blue-500/10'    : 'bg-slate-500/10'
                    }`}>
                      {job.status === 'completed' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> :
                       job.status === 'running'   ? <Activity      className="w-5 h-5 text-blue-500"    /> :
                                                    <RefreshCw     className="w-5 h-5 text-slate-500"   />}
                    </div>
                    <div>
                      <p className="font-medium">{job.model}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>Started: {job.startedAt}</span>
                        <span>Duration: {job.duration}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="outline" className={`text-xs ${
                      job.status === 'completed' ? 'border-emerald-500 text-emerald-500' :
                      job.status === 'running'   ? 'border-blue-500 text-blue-500'       : 'border-slate-500 text-slate-500'
                    }`}>
                      {job.status}
                    </Badge>
                    {job.status === 'running' && (
                      <div className="w-32">
                        <div className="h-2 bg-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${job.progress}%` }} />
                        </div>
                        <p className="text-xs text-right mt-1">{job.progress}%</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* ── Feature Engineering ── */}
        <TabsContent value="features" className="space-y-6">
          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Feature Engineering Pipeline
            </h3>
            <div className="space-y-4">
              {[
                { step: 1, title: 'Data Ingestion',    desc: 'Financial statements, market data, and alternative data sources' },
                { step: 2, title: 'Feature Extraction', desc: 'Calculate financial ratios, industry benchmarks, and temporal features' },
                { step: 3, title: 'Feature Selection',  desc: 'SHAP-based feature importance and correlation analysis' },
                { step: 4, title: 'Feature Scaling',    desc: 'Normalization and outlier handling' },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {step}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Feature Importance (PhonePe &amp; Indian Bank Data)
            </h3>
            <div className="space-y-4">
              {[
                { name: 'UPI Transaction Frequency (PhonePe)',       importance: 0.28 },
                { name: 'Average Bank Balance (HDFC/SBI/ICICI)',     importance: 0.22 },
                { name: 'Merchant Trust Score Node',                 importance: 0.18 },
                { name: 'EMI Bounce Rate',                           importance: 0.15 },
                { name: 'Cash Flow Velocity',                        importance: 0.12 },
                { name: 'Geo-Velocity Anomalies',                    importance: 0.05 },
              ].map((feature, index) => (
                <div key={index}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{feature.name}</span>
                    <span className="font-mono">{(feature.importance * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${feature.importance * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* ── Evaluation ── */}
        <TabsContent value="evaluation" className="space-y-6">
          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Model Evaluation Metrics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-medium mb-3">PD Model Performance</h4>
                <div className="space-y-3">
                  {[
                    { label: 'Accuracy',  value: '87.5%' },
                    { label: 'Precision', value: '86.2%' },
                    { label: 'Recall',    value: '85.8%' },
                    { label: 'F1 Score',  value: '86.0%' },
                    { label: 'AUC-ROC',   value: '0.92'  },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-mono">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-medium mb-3">LGD Model Performance</h4>
                <div className="space-y-3">
                  {[
                    { label: 'MAE',     value: '12.3%' },
                    { label: 'RMSE',    value: '15.8%' },
                    { label: 'R²',      value: '0.72'  },
                    { label: 'AUC-ROC', value: '0.85'  },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-mono">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Calibration Analysis
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Overall Calibration',  sub: 'Expected vs Actual Defaults',  value: '0.03 (Excellent)', dot: 'bg-emerald-500' },
                { label: 'PD Range Calibration', sub: 'By risk bucket',               value: '0.02 (Excellent)', dot: 'bg-emerald-500' },
                { label: 'Time Stability',        sub: 'Rolling window analysis',      value: '0.06 (Good)',      dot: 'bg-amber-500'   },
              ].map(({ label, sub, value, dot }) => (
                <div key={label} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${dot}`} />
                    <span className="text-sm font-mono">{value}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* ── Deployment ── */}
        <TabsContent value="deployment" className="space-y-6">
          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Model Deployment Status
            </h3>
            <div className="space-y-4">
              {[
                {
                  icon: <CheckCircle2 className="w-5 h-5 text-white" />,
                  name: 'PhonePe Fraud Pipeline v2.0',
                  desc: 'Active in production, scanning live transactions.',
                },
                {
                  icon: <Activity className="w-5 h-5 text-white" />,
                  name: 'Indian Bank Cash Flow Analyzer',
                  desc: 'Active in production, hooked to HDFC/SBI/ICICI APIs.',
                },
              ].map(({ icon, name, desc }) => (
                <div key={name} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-lg gap-3">
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center">
                      {icon}
                    </div>
                    <div>
                      <p className="font-medium text-sm md:text-base">{name}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-emerald-500 text-emerald-500 w-fit">Active</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-card border border-border p-6">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-4">
              Deployment Configuration
            </h3>
            <div className="space-y-4">
              {[
                { label: 'PhonePe Integration Endpoint',    value: 'https://api.aegiscredit.com/v1/integrations/phonepe/live' },
                { label: 'Indian Banking Core Endpoint',    value: 'https://api.aegiscredit.com/v1/integrations/banks/aggregate' },
                { label: 'Inference Latency',               value: '12ms (p50) / 45ms (p99)' },
                { label: 'Throughput',                      value: '12,450 requests/second' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <Label className="text-xs">{label}</Label>
                  <Input value={value} disabled className="mt-1 font-mono text-xs" />
                </div>
              ))}
              <div>
                <Label className="text-xs">Monitoring Alerts</Label>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {['PhonePe API: Stable', 'HDFC Link: Online', 'SBI Link: Online', 'ICICI Link: Online'].map((badge) => (
                    <Badge key={badge} variant="outline" className="border-emerald-500 text-emerald-500">{badge}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: <FileText className="w-5 h-5 text-primary" />, title: 'Train New Model',  desc: 'Start training a new model version with updated features and data' },
          { icon: <Database className="w-5 h-5 text-primary" />, title: 'Data Pipeline',    desc: 'Configure data sources and feature engineering pipeline' },
          { icon: <Settings className="w-5 h-5 text-primary" />, title: 'Model Settings',   desc: 'Configure hyperparameters and training options' },
        ].map(({ icon, title, desc }) => (
          <Card key={title} className="bg-card border border-border p-5 hover:border-primary/30 transition-colors cursor-pointer">
            <div className="flex items-center gap-3 mb-3">
              {icon}
              <h3 className="font-medium">{title}</h3>
            </div>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
