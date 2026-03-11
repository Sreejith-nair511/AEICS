# AEGIS Credit Intelligence Platform

## Institutional-Grade Credit Decisioning System with Embedded Finance

A comprehensive credit intelligence platform designed for institutional use, featuring advanced risk assessment, real-time market data integration, and embedded finance capabilities tailored for the Indian financial market.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Development](#development)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Compliance](#compliance)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

AEGIS Credit Intelligence is a next-generation credit assessment platform that combines traditional underwriting methodologies with modern machine learning techniques. This implementation represents a novel approach to embedded finance, integrating real-time Indian stock market data, trading platform connectivity (Zerodha, Groww), and comprehensive financial news aggregation into a unified decision-making framework.

### Novel Implementation Aspects

This platform introduces several first-of-their-kind features in the credit intelligence space:

1. **Integrated Market Data Pipeline**: Real-time integration with Indian stock exchanges (NSE, BSE) providing live market indices, stock prices, and market breadth indicators that directly influence credit risk assessments.

2. **Embedded Finance Hub**: Unified interface combining trading platforms, investment tools, and financial news feeds, enabling loan officers to make informed decisions based on current market conditions.

3. **Dynamic Risk Modeling**: Machine learning models that incorporate live market volatility (India VIX), sectoral performance, and macroeconomic indicators into credit scoring algorithms.

4. **Multi-Platform Data Aggregation**: Simultaneous integration with Zerodha Kite, Groww, and multiple financial news sources (Economic Times, MoneyControl, CNBC TV18, NDTV Profit) for comprehensive borrower analysis.

5. **Automated CAM Generation**: Computer-assisted credit assessment reports that automatically update based on changing market conditions and borrower financial health.

---

## Key Features

### Core Banking Functions

- **Borrower Management**: Comprehensive borrower profiles with organization linkage, financial history, and risk metrics
- **Credit Assessment**: Automated underwriting with customizable scoring models and approval workflows
- **Portfolio Monitoring**: Real-time portfolio tracking with exposure limits, concentration analysis, and early warning signals
- **Stress Testing**: Scenario-based risk analysis with customizable parameters and regulatory compliance reporting
- **CAM Reports**: Automated Credit Assessment Memorandum generation with executive summaries and detailed analytics

### Embedded Finance Integration

- **Live Market Data**: 
  - NIFTY 50, SENSEX, BANK NIFTY, FIN NIFTY indices
  - India VIX volatility index
  - Market breadth (advances/declines)
  - Top gainers and losers
  - Currency rates (USD/INR)

- **Trading Platform Integration**:
  - Zerodha Kite: Watchlist monitoring, portfolio summary, quick stats
  - Groww: Mutual fund tracking, IPO information, SIP calculator

- **Financial News & Video Feed**:
  - Curated financial news from Economic Times, MoneyControl
  - Live video streams from leading business channels
  - Categorized news: Market, Company, Economy, Global Markets
  - Verified YouTube embeds for reliable playback

- **Google Search Integration**:
  - Contextual search for financial data
  - Direct links to NSE, BSE, and financial news websites

### Advanced Analytics

- **Risk Matrix**: Visual representation of portfolio risk distribution
- **ML Models**: Live machine learning model predictions with confidence intervals
- **Sector Analysis**: Industry-specific risk factors and performance metrics
- **Trend Analysis**: Historical data visualization with predictive modeling

### User Experience

- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Dark/Light Themes**: Customizable user interface themes
- **Multilingual Support**: English and Hindi language options
- **Real-time Updates**: WebSocket-based live data streaming
- **Quick Access Navigation**: Streamlined sidebar and top-bar navigation

---

## Technology Stack

### Frontend

- **Framework**: Next.js 16.1.6 (App Router)
- **Language**: TypeScript 5.x
- **UI Library**: React 19.2.4
- **Styling**: Tailwind CSS 3.x
- **Components**: shadcn/ui (custom component library)
- **State Management**: React Hooks (useState, useEffect)
- **Authentication**: Clerk (Next.js SDK)
- **HTTP Client**: Axios

### Backend

- **Database**: Supabase (PostgreSQL)
- **Backend Services**: Python FastAPI (microservices architecture)
- **ORM**: Supabase JavaScript/Python clients
- **Real-time**: Supabase Realtime subscriptions

### Machine Learning

- **Framework**: Python scikit-learn
- **Model Serving**: FastAPI endpoints
- **Data Processing**: Pandas, NumPy

### DevOps & Infrastructure

- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **CI/CD**: GitHub Actions (configured)
- **Hosting**: Vercel (frontend), Railway/AWS (backend)

### Third-Party Integrations

- **Authentication**: Clerk
- **Database**: Supabase
- **Market Data**: Yahoo Finance API, NSE/BSE APIs
- **News Aggregation**: Google News RSS, YouTube Data API
- **Trading Platforms**: Zerodha Kite API, Groww API

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Web App    │  │  Mobile Web  │  │   Tablet     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Presentation Layer                        │
│  ┌────────────────────────────────────────────────────┐    │
│  │        Next.js App Router (Protected Routes)       │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │    │
│  │  │ Dashboard│  │Borrowers │  │ Embedded Finance │ │    │
│  │  └──────────┘  └──────────┘  └──────────────────┘ │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ API Routes   │  │  Middleware  │  │   Services   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Integration Layer                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ Supabase │  │  Clerk   │  │ External │  │   ML     │  │
│  │ Database │  │  Auth    │  │   APIs   │  │ Services │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Directory Structure

```
IIT_Hyd-fixes/
├── app/
│   ├── (auth)/                    # Authentication routes
│   │   ├── sign-in/
│   │   ├── sign-up/
│   │   └── layout.tsx
│   ├── (protected)/               # Protected application routes
│   │   ├── analytics/
│   │   ├── borrowers/
│   │   ├── cam-reports/
│   │   ├── embedded-finance/      # Embedded finance hub
│   │   ├── ml-models/
│   │   ├── portfolio/
│   │   ├── settings/
│   │   ├── stress-testing/
│   │   ├── underwriting/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── api/                       # API endpoints
│   │   ├── audit-logs/
│   │   ├── borrowers/
│   │   ├── cam/
│   │   ├── copilot/
│   │   ├── market-data/           # Market data endpoint
│   │   ├── news/
│   │   ├── portfolio/
│   │   └── ...
│   ├── layout.tsx                 # Root layout
│   └── globals.css
├── backend/                       # Python FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   └── ...
├── components/
│   ├── auth/                      # Authentication components
│   ├── borrower/                  # Borrower-specific components
│   ├── cam/                       # CAM report components
│   ├── copilot/                   # Copilot UI components
│   ├── dashboard/                 # Dashboard widgets
│   ├── layout/                    # Layout components
│   │   ├── app-sidebar.tsx
│   │   ├── institutional-sidebar.tsx
│   │   ├── top-bar.tsx
│   │   └── ...
│   ├── news/                      # News feed components
│   ├── stress-testing/            # Stress test components
│   └── ui/                        # Base UI components
├── hooks/                         # Custom React hooks
├── i18n/                          # Internationalization
├── lib/                           # Utility libraries
│   ├── audit/                     # Audit logging
│   ├── auth/                      # Auth utilities
│   ├── groq/                      # Groq AI integration
│   ├── supabase/                  # Supabase client
│   ├── validation/                # Validation schemas
│   └── ...
├── services/                      # Business logic services
│   ├── cam-generator.ts
│   ├── copilot-agent.ts
│   ├── news-service.ts
│   ├── risk-engine.ts
│   └── stress-testing.ts
├── docs/                          # Documentation
└── supabase/                      # Database schema & migrations
```

---

## Installation

### Prerequisites

- Node.js 20.x or higher
- pnpm 9.x or npm 10.x
- Python 3.10+ (for backend services)
- Supabase account
- Clerk account
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/Sreejith-nair511/AEICS.git
cd AEICS
```

### Step 2: Install Frontend Dependencies

```bash
pnpm install
```

### Step 3: Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 4: Set Up Environment Variables

Copy `.env.example` to `.env.local` and configure all required environment variables (see [Environment Configuration](#environment-configuration)).

### Step 5: Initialize Database

```bash
# Connect to Supabase and run migrations
psql -h <host> -U postgres -d postgres -f supabase/schema.sql
```

### Step 6: Start Development Server

```bash
pnpm run dev
```

The application will be available at `http://localhost:3000`.

---

## Environment Configuration

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your-key
CLERK_SECRET_KEY=sk_test_your-key

# Clerk OAuth (optional)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/setup-required

# Groq API (AI Services)
GROQ_API_KEY=gsk_your-api-key

# Backend API (if separate)
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000

# Application Settings
NEXT_PUBLIC_APP_NAME="AEGIS Credit Intelligence"
NEXT_PUBLIC_ENVIRONMENT=development
```

**Important**: Never commit `.env.local` to version control. Use `.env.example` as a template.

---

## Development

### Running in Development

Frontend:
```bash
pnpm run dev
```

Backend:
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Building for Production

```bash
pnpm run build
pnpm run start
```

### Code Style

- ESLint configuration enforces TypeScript best practices
- Prettier handles code formatting
- Husky pre-commit hooks run lint-staged

### Testing

```bash
pnpm test
```

### Database Migrations

```bash
# Create new migration
supabase migration new migration_name

# Apply migrations
supabase db push
```

---

## Deployment

### Frontend Deployment (Vercel)

1. Push code to GitHub repository
2. Import project in Vercel dashboard
3. Configure environment variables
4. Deploy

### Backend Deployment (Railway/AWS)

**Railway:**
1. Connect GitHub repository
2. Configure Python runtime
3. Add environment variables
4. Deploy

**AWS (EC2):**
```bash
# SSH into EC2 instance
ssh -i key.pem ec2-user@instance-ip

# Clone repository
git clone https://github.com/Sreejith-nair511/AEICS.git

# Install dependencies
pip install -r requirements.txt

# Run with Gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app --bind 0.0.0.0:8000
```

### Docker Deployment

```bash
# Build images
docker-compose build

# Run containers
docker-compose up -d

# View logs
docker-compose logs -f
```

Access the application at `http://localhost:3000`.

---

## API Documentation

### REST API Endpoints

#### Borrowers

```
GET    /api/borrowers              # List all borrowers
POST   /api/borrowers              # Create borrower
GET    /api/borrowers/:id          # Get borrower details
PUT    /api/borrowers/:id          # Update borrower
DELETE /api/borrowers/:id          # Delete borrower
```

#### Market Data

```
GET    /api/market-data            # Get real-time market indices
GET    /api/market-data/nifty      # Get NIFTY 50 data
GET    /api/market-data/sensex     # Get SENSEX data
GET    /api/market-data/vix        # Get India VIX
```

#### CAM Reports

```
GET    /api/cam/:borrowerId        # Generate CAM report
POST   /api/cam/generate           # Batch generate reports
GET    /api/cam-reports            # List all reports
```

#### Analytics

```
GET    /api/portfolio/metrics      # Portfolio statistics
GET    /api/analytics/risk         # Risk matrix data
GET    /api/stress-testing/:id     # Stress test results
```

#### News & Content

```
GET    /api/news/:borrowerId       # Get curated financial news
GET    /api/articles               # List articles
POST   /api/articles               # Create article
```

### Response Format

All API responses follow a consistent structure:

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message",
  "timestamp": "2026-03-11T10:30:00Z"
}
```

Error responses:

```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message",
  "timestamp": "2026-03-11T10:30:00Z"
}
```

---

## Security

### Authentication & Authorization

- **Clerk Authentication**: Secure user authentication with OAuth support
- **Role-Based Access Control (RBAC)**: Three-tier permission system
  - Admin: Full system access
  - Manager: Team and borrower management
  - Analyst: Read-only and limited write permissions
- **Organization Isolation**: Multi-tenant architecture with strict data segregation
- **Audit Logging**: Comprehensive activity tracking

### Data Protection

- **Encryption**: All data encrypted in transit (TLS 1.3) and at rest (AES-256)
- **Environment Variables**: Sensitive credentials stored securely
- **API Rate Limiting**: Prevents abuse and DoS attacks
- **Input Validation**: Zod schemas validate all user inputs
- **SQL Injection Prevention**: Parameterized queries via Supabase ORM

### Best Practices

- No hardcoded credentials
- Regular dependency updates
- Security headers configured
- CORS properly configured
- CSRF protection enabled

---

## Compliance

### RBI Guidelines

This platform adheres to Reserve Bank of India guidelines for digital lending:

- Transparent interest rate calculations
- Clear disclosure of terms and conditions
- Grievance redressal mechanism
- Data privacy and security standards
- Fair practice code for lenders

### Data Privacy

- GDPR-compliant data handling
- User consent management
- Right to data deletion
- Data portability support
- Privacy by design principles

### SEBI Compliance

- SEBI registered research analyst disclaimers
- Investment advisory disclosures
- Conflict of interest policies
- Accurate and fair reporting

---

## Contributing

We welcome contributions from the community. Please follow these guidelines:

### Contribution Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards

- Follow existing code style
- Write meaningful commit messages
- Add comments for complex logic
- Include tests for new features
- Update documentation as needed

### Pull Request Requirements

- Clear description of changes
- Link to related issues
- Passing CI/CD pipeline
- No merge conflicts
- Approved code review

---

## License

This project is proprietary software. All rights reserved.

Unauthorized copying, distribution, modification, or use of this software is strictly prohibited.

---

## Support

For technical support, questions, or feature requests:

- **Email**: support@aegiscreditintelligence.com
- **Documentation**: https://github.com/Sreejith-nair511/AEICS/docs
- **Issue Tracker**: https://github.com/Sreejith-nair511/AEICS/issues

---

## Acknowledgments

- Built with Next.js and Supabase
- Authentication powered by Clerk
- UI components from shadcn/ui
- Market data from Yahoo Finance and NSE/BSE
- News integration via Google News and YouTube

---

## Version Information

- **Current Version**: 1.0.0
- **Release Date**: March 2026
- **Last Updated**: March 11, 2026

---

*This is a novel, first-of-its-kind implementation of an integrated credit intelligence platform with embedded finance capabilities specifically designed for the Indian financial ecosystem.*
