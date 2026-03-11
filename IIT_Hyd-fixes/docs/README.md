# Aegis Credit Intelligence Platform

> **Production-grade institutional credit decisioning platform for Indian NBFCs and private credit funds**

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)

##  Overview

Aegis is a comprehensive credit risk management and underwriting platform that combines real-time risk assessment, portfolio analytics, AI-powered insights, and institutional-grade UI. Built specifically for the Indian financial services market with RBI NBFC compliance.

### Key Capabilities

- **Credit Risk Engine**: Real-time PD/LGD/EAD calculations with SHAP-like explainability
- **Stress Testing**: Scenario analysis with custom and predefined stress scenarios
- **CAM Generation**: AI-powered Credit Appraisal Memorandum generation using Groq LLaMA
- **Portfolio Intelligence**: Real-time portfolio monitoring with risk aggregation
- **Copilot Agent**: Conversational AI for credit analysis and insights
- **News & Sentiment**: Google News integration with sentiment analysis for borrowers
- **Multi-tenant**: Organization-based isolation with role-based access control
- **Audit Trail**: Complete audit logging for regulatory compliance

---

##  Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Database Setup](#-database-setup)
- [Configuration](#-configuration)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Risk Model](#-risk-model)
- [Security & Compliance](#-security--compliance)
- [Deployment](#-deployment)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)

---

##  Features

### 1. Credit Risk Assessment
- **Real-time PD Calculation**: Logistic regression model with financial ratios
- **Industry-specific LGD**: Customized loss given default by sector
- **EAD Calculation**: Exposure at default with utilization factors
- **Risk Ratings**: AAA to C based on PD thresholds (RBI aligned)
- **SHAP Values**: Feature attribution for model explainability
- **Recommended Limits**: Data-driven credit limit recommendations
- **Risk Premium**: Pricing recommendations based on risk metrics

### 2. Stress Testing Engine
- **Predefined Scenarios**: Mild/Severe Recession, Industry Crisis, Rate Shock
- **Custom Scenarios**: User-defined revenue, margin, and interest rate shocks
- **Real-time Recalculation**: Instant stressed PD, limits, and DSCR
- **Scenario Comparison**: Side-by-side analysis of multiple scenarios
- **Historical Tracking**: Stress test result versioning

### 3. AI-Powered CAM Generation
- **Groq LLaMA Integration**: Fast, high-quality credit memo generation
- **Structured Output**: Executive summary, business overview, financial analysis
- **Risk Assessment**: Automated risk narrative with SHAP insights
- **Recommendations**: Approve/Conditional/Decline with reasoning
- **Covenants Package**: Automated covenant suggestions
- **Export Ready**: PDF-ready formatting

### 4. Portfolio Analytics
- **Real-time Metrics**: Total exposure, weighted PD, expected loss
- **Industry Concentration**: Sector-wise exposure breakdown
- **Risk Distribution**: Rating-wise borrower distribution
- **Trend Analysis**: 6-month portfolio trend tracking
- **Capital Utilization**: Real-time capital deployment monitoring
- **Heatmaps**: Visual risk concentration analysis

### 5. Copilot Agent
- **Conversational AI**: Natural language credit analysis
- **Context-aware**: Understands borrower-specific context
- **Multi-turn Dialogue**: Maintains conversation history
- **Groq-powered**: Fast response times with LLaMA 3.3 70B
- **Actionable Insights**: Specific recommendations and next steps

### 6. News & Sentiment Analysis
- **Google News Integration**: Real-time news fetching for borrowers
- **Sentiment Scoring**: -1 to +1 sentiment analysis
- **Keyword Extraction**: Automatic topic identification
- **Historical Tracking**: News article archival
- **Risk Alerts**: Negative sentiment notifications

### 7. Multi-tenant Architecture
- **Organization Isolation**: Complete data separation
- **Role-based Access**: Admin, Underwriter, Analyst, Viewer roles
- **Permission System**: Granular action-level permissions
- **User Management**: Clerk authentication with Supabase sync
- **Audit Logging**: Complete action trail per organization

### 8. Institutional UI
- **Terminal Aesthetics**: Bloomberg/Reuters inspired design
- **Dark/Light/High-contrast Modes**: Professional theme system
- **Executive Blue**: Lighter, more readable color scheme (#1a1f2e)
- **Tabular Numbers**: Monospace financial data
- **Sparklines**: Inline trend visualization
- **Micro Badges**: Compact risk indicators
- **8px Grid System**: Precise, consistent spacing

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js 16)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Dashboard   │  │  Borrowers   │  │  Underwriting│     │
│  │  Analytics   │  │  Portfolio   │  │  CAM Reports │     │
│  │  Copilot     │  │  Settings    │  │  Stress Test │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Layer (Next.js API Routes)            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Borrowers   │  │  Portfolio   │  │  Underwriting│     │
│  │  CAM         │  │  Stress Test │  │  Copilot     │     │
│  │  News        │  │  Audit Logs  │  │  Sync User   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Supabase   │  │     Groq     │  │ Google News  │
│  PostgreSQL  │  │  LLaMA 3.3   │  │     RSS      │
│     RLS      │  │   70B Specdec│  │              │
└──────────────┘  └──────────────┘  └──────────────┘
```

### Data Flow

1. **Authentication**: Clerk → Middleware → Supabase user sync
2. **Authorization**: RLS policies enforce organization isolation
3. **Risk Calculation**: Financial data → Risk engine → Database
4. **AI Generation**: Context → Groq API → Structured output
5. **Real-time Updates**: Database triggers → Client refresh

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16.1 (App Router, React 19, Turbopack)
- **Language**: TypeScript 5.0
- **Styling**: Tailwind CSS 3.4
- **UI Components**: Radix UI + shadcn/ui
- **Charts**: Recharts
- **Authentication**: Clerk
- **State Management**: React hooks + Server Components

### Backend
- **Database**: Supabase (PostgreSQL 14)
- **ORM**: Supabase Client
- **Authentication**: Clerk + Supabase RLS
- **API**: Next.js API Routes
- **AI**: Groq (LLaMA 3.3 70B Versatile)

### Services
- **Risk Engine**: TypeScript (services/risk-engine.ts)
- **Stress Testing**: TypeScript (services/stress-testing.ts)
- **CAM Generator**: TypeScript + Groq (services/cam-generator.ts)
- **Copilot Agent**: TypeScript + Groq (services/copilot-agent.ts)
- **News Service**: TypeScript + Google News RSS (services/news-service.ts)

### Infrastructure
- **Hosting**: Vercel (recommended) or self-hosted
- **Database**: Supabase Cloud or self-hosted PostgreSQL
- **Storage**: Supabase Storage (for documents)
- **CDN**: Vercel Edge Network

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- pnpm 8+ (or npm/yarn)
- Supabase account (or PostgreSQL 14+)
- Clerk account (for authentication)
- Groq API key (for AI features)

### 1. Clone Repository

```bash
git clone https://github.com/Sreejith-nair511/IIT-Hyder.git
cd IIT-Hyder
```

### 2. Install Dependencies

```bash
pnpm install
# or
npm install
```

### 3. Environment Setup

Create `.env.local` file:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Groq AI
GROQ_API_KEY=gsk_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

See `.env.local.example` for complete reference.

### 4. Database Setup

Run the schema in Supabase SQL Editor:

```bash
# Copy schema to Supabase SQL Editor
cat supabase/schema.sql
```

Or if using local PostgreSQL:

```bash
psql -U postgres -d aegis_credit -f supabase/schema.sql
```

### 5. Seed Test Data (Optional)

```bash
# Run in Supabase SQL Editor
cat create-test-org.sql
```

This creates:
- Test organization
- Test users (admin, underwriter, analyst)
- Sample borrowers with financial data
- Risk outputs

### 6. Run Development Server

```bash
pnpm dev
# or
npm run dev
```

Visit: http://localhost:3000

### 7. Sign In

1. Go to http://localhost:3000/sign-in
2. Create account or sign in
3. If you see "Account Setup Required", visit: http://localhost:3000/force-refresh
4. You'll be redirected to dashboard

---

## 💾 Database Setup

### Schema Overview

The platform uses 15+ tables with Row Level Security (RLS):

#### Core Tables
- `organizations` - Multi-tenant organizations
- `users` - User profiles synced from Clerk
- `borrowers` - Company/borrower information
- `financial_metrics` - Financial statements by fiscal year
- `risk_outputs` - PD/LGD/EAD calculations with model version
- `stress_scenarios` - Stress test results
- `cam_reports` - Generated credit memos
- `audit_logs` - Complete audit trail

#### News & Sentiment
- `news_articles` - Fetched news with sentiment scores

#### Future (Portfolio Intelligence)
- `broker_connections` - Encrypted broker API credentials
- `portfolio_holdings` - Stock holdings data
- `portfolio_transactions` - Buy/sell transactions
- `stock_sentiment` - Stock-level news and sentiment
- `borrower_portfolio_exposure` - Credit-portfolio linkage

### Running Migrations

```bash
# Run base schema
psql -U postgres -d aegis_credit -f supabase/schema.sql

# Run news migration
psql -U postgres -d aegis_credit -f supabase/migrations/002_add_news_articles.sql
```

### RLS Policies

All tables have Row Level Security enabled:
- Users can only see data from their organization
- Role-based INSERT/UPDATE/DELETE permissions
- Audit logs are append-only
- Service role bypasses RLS for admin operations

---

## ⚙️ Configuration

### Clerk Setup

1. Create app at https://clerk.com
2. Enable email/password authentication
3. Add public metadata field: `organizationId` (string)
4. Add public metadata field: `role` (string)
5. Copy API keys to `.env.local`

### Supabase Setup

1. Create project at https://supabase.com
2. Run schema from `supabase/schema.sql`
3. Enable RLS on all tables
4. Copy API keys to `.env.local`
5. Create storage bucket: `financial-documents`

### Groq Setup

1. Get API key from https://console.groq.com
2. Add to `.env.local` as `GROQ_API_KEY`
3. Default model: `llama-3.3-70b-versatile`

---

##  Project Structure

```
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   │   ├── sign-in/
│   │   └── sign-up/
│   ├── (protected)/              # Protected pages (requires auth)
│   │   ├── page.tsx              # Dashboard
│   │   ├── borrowers/            # Borrower list & details
│   │   ├── portfolio/            # Portfolio analytics
│   │   ├── analytics/            # Risk analytics
│   │   ├── underwriting/         # New assessments
│   │   ├── cam-reports/          # CAM generation
│   │   ├── stress-testing/       # Stress scenarios
│   │   └── settings/             # User settings
│   ├── api/                      # API routes
│   │   ├── borrowers/
│   │   ├── portfolio/
│   │   ├── underwriting/
│   │   ├── cam/
│   │   ├── stress-testing/
│   │   ├── copilot/
│   │   ├── news/
│   │   └── sync-user/
│   ├── layout.tsx                # Root layout
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── auth/                     # Auth components
│   ├── borrower/                 # Borrower components
│   ├── cam/                      # CAM components
│   ├── copilot/                  # Copilot UI
│   ├── dashboard/                # Dashboard widgets
│   ├── layout/                   # Layout components
│   ├── news/                     # News feed
│   ├── shared/                   # Shared components
│   ├── stress-testing/           # Stress test UI
│   └── ui/                       # Base UI components (shadcn)
├── lib/                          # Utilities
│   ├── api-client.ts             # API client
│   ├── auth/                     # Auth utilities
│   ├── audit/                    # Audit logging
│   ├── groq/                     # Groq client
│   ├── supabase/                 # Supabase clients
│   ├── theme/                    # Theme context
│   ├── validation/               # Validation schemas
│   └── utils.ts                  # General utilities
├── services/                     # Business logic
│   ├── risk-engine.ts            # PD/LGD/EAD calculations
│   ├── stress-testing.ts         # Stress scenarios
│   ├── cam-generator.ts          # CAM generation
│   ├── copilot-agent.ts          # Copilot AI
│   └── news-service.ts           # News fetching
├── hooks/                        # React hooks
│   ├── use-permissions.ts
│   ├── use-theme.ts
│   └── use-toast.ts
├── supabase/                     # Database
│   ├── schema.sql                # Main schema
│   └── migrations/               # Migration files
├── middleware.ts                 # Next.js middleware (auth)
├── next.config.mjs               # Next.js config
├── tailwind.config.ts            # Tailwind config
└── tsconfig.json                 # TypeScript config
```

---

##  API Documentation

### Authentication

All API routes require authentication via Clerk. Middleware validates JWT and syncs user to Supabase.

### Endpoints

#### Borrowers

```typescript
GET /api/borrowers
// Returns: Array of borrowers with latest risk outputs

POST /api/borrowers
// Body: { company_name, industry, jurisdiction }
// Returns: Created borrower
```

#### Portfolio Metrics

```typescript
GET /api/portfolio/metrics
// Returns: {
//   totalExposure: number
//   weightedPD: number
//   expectedLoss: number
//   capitalUtilization: number
//   borrowerCount: number
//   industryExposure: Array<{name, value, exposure}>
//   riskRatingDistribution: Array<{rating, count}>
//   portfolioTrend: Array<{month, exposure, pd}>
// }
```

#### Underwriting

```typescript
POST /api/underwriting/[borrowerId]
// Body: {
//   revenue, ebitda, totalDebt, equity,
//   cashFlow, interestExpense, currentExposure
// }
// Returns: {
//   pd, lgd, ead, expected_loss,
//   risk_rating, recommended_limit,
//   risk_premium, shap_values
// }
```

#### CAM Generation

```typescript
POST /api/cam/[borrowerId]
// Returns: {
//   executive_summary, business_overview,
//   financial_analysis, risk_assessment,
//   facility_structure, recommendation,
//   covenants
// }
```

#### Stress Testing

```typescript
POST /api/stress-testing/[borrowerId]
// Body: {
//   scenario_name, revenue_shock,
//   margin_shock, interest_shock
// }
// Returns: {
//   stressed_pd, stressed_limit,
//   stressed_expected_loss, stressed_dscr
// }
```

#### Copilot

```typescript
POST /api/copilot/[borrowerId]
// Body: { message, conversation_history }
// Returns: { response, context_used }
```

#### News

```typescript
GET /api/news/[borrowerId]
// Returns: Array of news articles with sentiment

POST /api/news/[borrowerId]
// Triggers: Fresh news fetch
```

---

## Risk Model

### PD Calculation

```typescript
PD = 1 / (1 + exp(-0.15 * (basePD - 10)))

basePD = (
  Leverage * 0.8 +
  DebtEquity * 0.6 +
  (2.0 - DSCR) * 3.0 +
  (15.0 - EBITDAMargin) * 0.3 +
  CashFlowAdequacy
) * IndustryMultiplier
```

### Industry Risk Multipliers

| Industry | Multiplier |
|----------|------------|
| Technology | 1.2x |
| Retail | 1.5x |
| Manufacturing | 1.3x |
| Healthcare | 0.9x |
| Financial Services | 0.8x |
| Energy | 1.4x |
| Real Estate | 1.1x |

### Risk Rating Thresholds

| Rating | PD Range | Description |
|--------|----------|-------------|
| AAA | 0.0-0.5% | Exceptional credit quality |
| AA | 0.5-1.5% | Very strong credit quality |
| A | 1.5-3.0% | Strong credit quality |
| BBB | 3.0-5.0% | Adequate credit quality |
| BB | 5.0-10.0% | Speculative |
| B | 10.0-20.0% | Highly speculative |
| C | 20.0%+ | Substantial risk |

### LGD by Industry

| Industry | Base LGD | With Collateral (70%) |
|----------|----------|----------------------|
| Technology | 55% | 38.5% |
| Healthcare | 40% | 28.0% |
| Financial Services | 35% | 24.5% |
| Manufacturing | 45% | 31.5% |
| Retail | 50% | 35.0% |
| Energy | 42% | 29.4% |
| Real Estate | 38% | 26.6% |

### Expected Loss Formula

```
EL = (PD / 100) × (LGD / 100) × EAD
```

### Risk Premium Calculation

```
Risk Premium = (EL Rate × 2.5) + (PD / 100 × 50)
Total Rate = Base Rate + Risk Premium
```

---

##  Security & Compliance

### Authentication & Authorization
- **Clerk**: Industry-standard authentication
- **JWT**: Secure token-based auth
- **RLS**: Database-level security
- **RBAC**: Role-based access control
- **Session Management**: Automatic token refresh

### Data Security
- **Encryption at Rest**: Supabase encryption
- **Encryption in Transit**: TLS 1.3
- **Token Encryption**: AES-256-GCM for broker tokens
- **Secrets Management**: Environment variables
- **No PII in Logs**: Redacted sensitive data

### Compliance
- **RBI NBFC Guidelines**: Risk model aligned
- **Data Localization**: India-based hosting
- **Audit Trail**: Complete action logging
- **Model Versioning**: Regulatory traceability
- **DPDP Act 2023**: Privacy compliance ready

### Audit Logging

Every action logged with:
- User ID and organization
- Action type and entity
- Timestamp and IP (optional)
- Model version used
- Complete details (JSON)

---

##  Deployment

### Vercel (Recommended)

1. **Connect Repository**
   ```bash
   vercel
   ```

2. **Add Environment Variables**
   - Go to Vercel dashboard
   - Add all variables from `.env.local`

3. **Deploy**
   ```bash
   vercel --prod
   ```

### Docker

```dockerfile
# Dockerfile included in repository
docker build -t aegis-credit .
docker run -p 3000:3000 --env-file .env.local aegis-credit
```

### Self-hosted

```bash
# Build
pnpm build

# Start
pnpm start
```

### Environment Checklist

- [ ] Clerk keys configured
- [ ] Supabase keys configured
- [ ] Groq API key configured
- [ ] Database schema deployed
- [ ] RLS policies enabled
- [ ] Storage bucket created
- [ ] Test organization created
- [ ] DNS configured
- [ ] SSL certificate installed

---

##  Roadmap

###  Completed (v1.0)
- [x] Credit risk engine with PD/LGD/EAD
- [x] Stress testing with custom scenarios
- [x] AI-powered CAM generation
- [x] Portfolio analytics dashboard
- [x] Copilot conversational AI
- [x] News & sentiment analysis
- [x] Multi-tenant architecture
- [x] Role-based access control
- [x] Audit logging
- [x] Institutional UI with themes

###  In Progress (v1.1)
- [ ] Portfolio Intelligence Module
  - [ ] Zerodha Kite Connect integration
  - [ ] Groww CSV import
  - [ ] Real-time holdings tracking
  - [ ] Credit-portfolio correlation
  - [ ] Stock-level sentiment
- [ ] Document Management
  - [ ] Financial statement upload
  - [ ] OCR extraction
  - [ ] Document versioning
- [ ] Enhanced Analytics
  - [ ] Concentration risk metrics
  - [ ] Vintage analysis
  - [ ] Migration matrices

###  Planned (v2.0)
- [ ] ML Model Training Pipeline
- [ ] Custom Model Builder
- [ ] Automated Monitoring & Alerts
- [ ] Regulatory Reporting
- [ ] API for Third-party Integration
- [ ] Mobile App (React Native)
- [ ] Advanced Visualization
- [ ] Collaboration Features

###  Future
- [ ] Alternative Data Integration
- [ ] ESG Scoring
- [ ] Supply Chain Risk
- [ ] Fraud Detection
- [ ] Blockchain Integration

---

<img width="1919" height="936" alt="Screenshot 2026-02-24 221637" src="https://github.com/user-attachments/assets/f4262215-eb5c-4cad-944a-a2124a1abe8e" />
<img width="1919" height="937" alt="Screenshot 2026-02-24 221620" src="https://github.com/user-attachments/assets/dc202736-0ba6-4355-b624-d161570eaa62" />
<img width="1919" height="945" alt="Screenshot 2026-02-24 221608" src="https://github.com/user-attachments/assets/654fe638-d7cb-4cb5-8893-b40d2da2d6d2" />
<img width="1916" height="935" alt="Screenshot 2026-02-24 221715" src="https://github.com/user-attachments/assets/b58d7224-553b-45f3-b74d-ff9503342a99" />
<img width="1918" height="930" alt="Screenshot 2026-02-24 221702" src="https://github.com/user-attachments/assets/e60f7817-09dc-4731-8023-c7191f1390b7" />


##  Documentation

### Additional Guides

- [Quick Start Guide](QUICKSTART.md) - Get up and running in 10 minutes
- [Developer Reference](DEVELOPER_QUICK_REFERENCE.md) - API and component reference
- [RBAC Guide](RBAC_GUIDE.md) - Role and permission system
- [Security Guide](PRODUCTION_SECURITY_GUIDE.md) - Security best practices
- [Deployment Guide](DEPLOYMENT.md) - Production deployment
- [Migration Guide](MIGRATION_GUIDE.md) - Upgrading between versions
- [Copilot Guide](COPILOT_USAGE_GUIDE.md) - Using the AI copilot
- [Portfolio Intelligence Plan](PORTFOLIO_INTELLIGENCE_IMPLEMENTATION_PLAN.md) - Broker integration roadmap

### Status Documents

- [Platform Status](PLATFORM_READY.md) - Current implementation status
- [Platform Ready](PLATFORM_STATUS.md) - Feature completion checklist
- [Final Status](FINAL_STATUS.md) - Latest build status

---

##  Contributing

This is a proprietary project. For collaboration inquiries, contact the maintainers.

### Development Workflow

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes with clear commits
3. Test thoroughly (unit + integration)
4. Update documentation
5. Submit pull request

### Code Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: Follow configured rules
- **Prettier**: Auto-format on save
- **Naming**: camelCase for variables, PascalCase for components
- **Comments**: JSDoc for functions, inline for complex logic

---

## 📄 License

Proprietary - Aegis Credit Intelligence Platform

Copyright © 2026 Aegis Credit Intelligence. All rights reserved.

---

## 🙏 Acknowledgments

- **Groq**: Fast AI inference with LLaMA models
- **Supabase**: PostgreSQL with RLS and real-time
- **Clerk**: Authentication and user management
- **Vercel**: Hosting and edge network
- **shadcn/ui**: Beautiful UI components
- **Radix UI**: Accessible primitives

---

## 📞 Support

- **Email**: support@aegiscredit.com
- **Documentation**: https://docs.aegiscredit.com
- **Status**: https://status.aegiscredit.com

---

## 🎓 Built at IIT Hyderabad

This platform was developed as part of advanced financial technology research at IIT Hyderabad, focusing on AI-powered credit decisioning for Indian financial institutions.

---

**Built for institutional credit decisioning. Not a demo. Not a template. Production-ready.**

🚀 **Ready to deploy. Ready to scale. Ready for production.**
