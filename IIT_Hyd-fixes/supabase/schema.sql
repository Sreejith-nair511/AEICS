-- ============================================================
--  AEGIS CREDIT INTELLIGENCE — COMPLETE DATABASE SCHEMA
--  Run this entire file in Supabase SQL Editor (fresh database)
--  Last updated: 2026
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 0. EXTENSIONS
-- ────────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ────────────────────────────────────────────────────────────
-- 1. CORE TABLES
-- ────────────────────────────────────────────────────────────

-- Organizations (multi-tenant root)
CREATE TABLE organizations (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users (synced from Clerk on every login)
CREATE TABLE users (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id  TEXT UNIQUE NOT NULL,
  email          TEXT NOT NULL,
  first_name     TEXT,
  last_name      TEXT,
  role           TEXT NOT NULL DEFAULT 'viewer'
                   CHECK (role IN ('admin', 'underwriter', 'analyst', 'viewer')),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- user_organizations — legacy mapping table (kept for backward compatibility)
CREATE TABLE user_organizations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         TEXT NOT NULL,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role            TEXT NOT NULL DEFAULT 'viewer'
                    CHECK (role IN ('admin', 'underwriter', 'analyst', 'viewer')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, organization_id)
);

-- Borrowers
CREATE TABLE borrowers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  company_name    TEXT NOT NULL,
  industry        TEXT NOT NULL,
  jurisdiction    TEXT DEFAULT 'India',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Financial metrics (one row per borrower per fiscal year)
CREATE TABLE financial_metrics (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  borrower_id         UUID NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  fiscal_year         INTEGER NOT NULL,
  revenue             NUMERIC NOT NULL,
  ebitda              NUMERIC NOT NULL,
  net_income          NUMERIC,
  total_debt          NUMERIC NOT NULL,
  equity              NUMERIC NOT NULL,
  cash_flow           NUMERIC,
  current_assets      NUMERIC,
  current_liabilities NUMERIC,
  interest_expense    NUMERIC,
  dscr                NUMERIC,
  debt_equity_ratio   NUMERIC,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Risk outputs (PD / LGD / EAD calculations)
CREATE TABLE risk_outputs (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  borrower_id       UUID NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  pd                NUMERIC NOT NULL,
  lgd               NUMERIC NOT NULL,
  ead               NUMERIC NOT NULL,
  expected_loss     NUMERIC NOT NULL,
  risk_rating       TEXT NOT NULL,
  recommended_limit NUMERIC NOT NULL,
  risk_premium      NUMERIC NOT NULL,
  model_version     TEXT NOT NULL,
  shap_values       JSONB,
  timestamp         TIMESTAMPTZ DEFAULT NOW()
);

-- Stress scenarios
CREATE TABLE stress_scenarios (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  borrower_id           UUID NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  scenario_name         TEXT NOT NULL,
  revenue_shock         NUMERIC NOT NULL,
  margin_shock          NUMERIC NOT NULL,
  interest_shock        NUMERIC NOT NULL,
  stressed_pd           NUMERIC NOT NULL,
  stressed_limit        NUMERIC NOT NULL,
  stressed_expected_loss NUMERIC NOT NULL,
  stressed_dscr         NUMERIC,
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- CAM (Credit Appraisal Memorandum) reports
CREATE TABLE cam_reports (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  borrower_id    UUID NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  generated_by   TEXT NOT NULL,
  model_version  TEXT NOT NULL,
  groq_model     TEXT NOT NULL,
  prompt_version TEXT NOT NULL,
  content        JSONB NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs (append-only)
CREATE TABLE audit_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         TEXT NOT NULL,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  action_type     TEXT NOT NULL,
  entity_type     TEXT,
  entity_id       UUID,
  details         JSONB,
  timestamp       TIMESTAMPTZ DEFAULT NOW()
);

-- News articles (Google News + sentiment)
CREATE TABLE news_articles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  borrower_id     UUID NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  source          TEXT,
  url             TEXT,
  published_at    TIMESTAMPTZ NOT NULL,
  sentiment_score DECIMAL(3,2),   -- -1.00 to +1.00
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);


-- ────────────────────────────────────────────────────────────
-- 2. INDEXES
-- ────────────────────────────────────────────────────────────

CREATE INDEX idx_users_clerk_id   ON users(clerk_user_id);
CREATE INDEX idx_users_org        ON users(organization_id);
CREATE INDEX idx_users_email      ON users(email);

CREATE INDEX idx_user_organizations_user ON user_organizations(user_id);
CREATE INDEX idx_user_organizations_org  ON user_organizations(organization_id);

CREATE INDEX idx_borrowers_org      ON borrowers(organization_id);
CREATE INDEX idx_borrowers_industry ON borrowers(industry);

CREATE INDEX idx_financial_metrics_borrower ON financial_metrics(borrower_id);

CREATE INDEX idx_risk_outputs_borrower  ON risk_outputs(borrower_id);
CREATE INDEX idx_risk_outputs_timestamp ON risk_outputs(timestamp DESC);

CREATE INDEX idx_stress_scenarios_borrower ON stress_scenarios(borrower_id);

CREATE INDEX idx_cam_reports_borrower ON cam_reports(borrower_id);

CREATE INDEX idx_audit_logs_user      ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_org       ON audit_logs(organization_id);
CREATE INDEX idx_audit_logs_entity    ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

CREATE INDEX idx_news_articles_borrower  ON news_articles(borrower_id);
CREATE INDEX idx_news_articles_org       ON news_articles(organization_id);
CREATE INDEX idx_news_articles_published ON news_articles(published_at DESC);
CREATE INDEX idx_news_articles_created   ON news_articles(created_at DESC);


-- ────────────────────────────────────────────────────────────
-- 3. UPDATED_AT TRIGGER (reusable)
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_news_articles_updated_at
  BEFORE UPDATE ON news_articles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ────────────────────────────────────────────────────────────
-- 4. ROW LEVEL SECURITY — enable on all tables
-- ────────────────────────────────────────────────────────────

ALTER TABLE organizations      ENABLE ROW LEVEL SECURITY;
ALTER TABLE users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE borrowers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_metrics  ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_outputs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE stress_scenarios   ENABLE ROW LEVEL SECURITY;
ALTER TABLE cam_reports        ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_articles      ENABLE ROW LEVEL SECURITY;


-- ────────────────────────────────────────────────────────────
-- 5. RLS POLICIES
-- ────────────────────────────────────────────────────────────

-- ── organizations ────────────────────────────────────────────

CREATE POLICY "Users can view their own organization"
  ON organizations FOR SELECT
  USING (
    id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );

-- ── users ─────────────────────────────────────────────────────

CREATE POLICY "Users can view users in their organization"
  ON users FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- ── user_organizations (legacy) ───────────────────────────────

CREATE POLICY "Users can view their own org memberships"
  ON user_organizations FOR SELECT
  USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- ── borrowers ─────────────────────────────────────────────────

CREATE POLICY "Users can view borrowers in their organization"
  ON borrowers FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );

CREATE POLICY "Admins and underwriters can insert borrowers"
  ON borrowers FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
        AND role IN ('admin', 'underwriter')
    )
  );

CREATE POLICY "Admins and underwriters can update borrowers"
  ON borrowers FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
        AND role IN ('admin', 'underwriter')
    )
  );

-- ── financial_metrics ─────────────────────────────────────────

CREATE POLICY "Users can view financial metrics for their org borrowers"
  ON financial_metrics FOR SELECT
  USING (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
      )
    )
  );

CREATE POLICY "Admins and underwriters can insert financial metrics"
  ON financial_metrics FOR INSERT
  WITH CHECK (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
          AND role IN ('admin', 'underwriter')
      )
    )
  );

-- ── risk_outputs ──────────────────────────────────────────────

CREATE POLICY "Users can view risk outputs for their org borrowers"
  ON risk_outputs FOR SELECT
  USING (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
      )
    )
  );

CREATE POLICY "Analysts and above can insert risk outputs"
  ON risk_outputs FOR INSERT
  WITH CHECK (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
          AND role IN ('admin', 'underwriter', 'analyst')
      )
    )
  );

-- ── stress_scenarios ──────────────────────────────────────────

CREATE POLICY "Users can view stress scenarios for their org borrowers"
  ON stress_scenarios FOR SELECT
  USING (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
      )
    )
  );

CREATE POLICY "Analysts and above can insert stress scenarios"
  ON stress_scenarios FOR INSERT
  WITH CHECK (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
          AND role IN ('admin', 'underwriter', 'analyst')
      )
    )
  );

-- ── cam_reports ───────────────────────────────────────────────

CREATE POLICY "Users can view CAM reports for their org borrowers"
  ON cam_reports FOR SELECT
  USING (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
      )
    )
  );

CREATE POLICY "Underwriters and above can insert CAM reports"
  ON cam_reports FOR INSERT
  WITH CHECK (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
          AND role IN ('admin', 'underwriter')
      )
    )
  );

-- ── audit_logs ────────────────────────────────────────────────

CREATE POLICY "Users can view audit logs for their org"
  ON audit_logs FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );

CREATE POLICY "All authenticated users can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (
    user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    AND organization_id IN (
      SELECT organization_id FROM users
      WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
    )
  );

-- ── news_articles ─────────────────────────────────────────────

CREATE POLICY "Users can view news for their org borrowers"
  ON news_articles FOR SELECT
  USING (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
      )
    )
  );

CREATE POLICY "Analysts and above can insert news"
  ON news_articles FOR INSERT
  WITH CHECK (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
          AND role IN ('admin', 'underwriter', 'analyst')
      )
    )
  );

CREATE POLICY "Analysts and above can delete news"
  ON news_articles FOR DELETE
  USING (
    borrower_id IN (
      SELECT id FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
          AND role IN ('admin', 'underwriter', 'analyst')
      )
    )
  );


-- ────────────────────────────────────────────────────────────
-- 6. STORAGE BUCKET (financial documents)
-- ────────────────────────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public)
VALUES ('financial-documents', 'financial-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users can view documents for their org borrowers"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'financial-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
      )
    )
  );

CREATE POLICY "Underwriters and above can upload documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'financial-documents'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM borrowers
      WHERE organization_id IN (
        SELECT organization_id FROM users
        WHERE clerk_user_id = current_setting('request.jwt.claims', true)::json->>'sub'
          AND role IN ('admin', 'underwriter')
      )
    )
  );


-- ────────────────────────────────────────────────────────────
-- 7. DEFAULT ORGANIZATION + SEED DATA
--    (required for auto-provisioning new users)
-- ────────────────────────────────────────────────────────────

-- Default org — must match DEFAULT_ORG_ID in app/api/sync-user/route.ts
INSERT INTO organizations (id, name)
VALUES ('550e8400-e29b-41d4-a716-446655440001', 'Test Bank')
ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- 8. SAMPLE BORROWERS (optional — delete if not needed)
-- ────────────────────────────────────────────────────────────

INSERT INTO borrowers (id, organization_id, company_name, industry, jurisdiction)
VALUES
  ('10000000-0000-0000-0000-000000000001', '550e8400-e29b-41d4-a716-446655440001', 'TechVenture Corp',      'Technology',         'India'),
  ('20000000-0000-0000-0000-000000000001', '550e8400-e29b-41d4-a716-446655440001', 'RetailChain Inc',       'Retail',             'India'),
  ('30000000-0000-0000-0000-000000000001', '550e8400-e29b-41d4-a716-446655440001', 'HealthServe Solutions', 'Healthcare',         'India'),
  ('40000000-0000-0000-0000-000000000001', '550e8400-e29b-41d4-a716-446655440001', 'Energy Partners LLC',   'Energy',             'India'),
  ('50000000-0000-0000-0000-000000000001', '550e8400-e29b-41d4-a716-446655440001', 'Manufacturing Global',  'Manufacturing',      'India'),
  ('60000000-0000-0000-0000-000000000001', '550e8400-e29b-41d4-a716-446655440001', 'Finance Digital Sys',   'Financial Services', 'India')
ON CONFLICT (id) DO NOTHING;

-- Sample financial metrics for each borrower
INSERT INTO financial_metrics
  (borrower_id, fiscal_year, revenue, ebitda, net_income, total_debt, equity, cash_flow, current_assets, current_liabilities, interest_expense, dscr, debt_equity_ratio)
VALUES
  ('10000000-0000-0000-0000-000000000001', 2024, 325.0,  89.5,  52.3, 120.0, 280.0,  75.0, 180.0,  95.0,  9.6,  9.32, 0.43),
  ('20000000-0000-0000-0000-000000000001', 2024, 215.0,  32.2,  18.1,  95.0, 150.0,  28.5, 120.0,  80.0,  7.6,  4.24, 0.63),
  ('30000000-0000-0000-0000-000000000001', 2024, 420.0, 125.6,  78.4,  85.0, 320.0,  95.0, 210.0,  90.0,  6.8, 18.47, 0.27),
  ('40000000-0000-0000-0000-000000000001', 2024, 380.0,  95.0,  58.0, 160.0, 260.0,  82.0, 195.0, 110.0, 12.8,  7.42, 0.62),
  ('50000000-0000-0000-0000-000000000001', 2024, 290.0,  58.0,  32.0, 130.0, 200.0,  48.0, 160.0, 105.0, 10.4,  5.58, 0.65),
  ('60000000-0000-0000-0000-000000000001', 2024, 510.0, 153.0,  98.0,  75.0, 420.0, 135.0, 280.0,  95.0,  6.0, 25.50, 0.18)
ON CONFLICT DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- 9. QUICK VERIFICATION QUERIES
--    Run these after to confirm everything is set up correctly
-- ────────────────────────────────────────────────────────────

-- SELECT 'organizations' AS tbl, COUNT(*) FROM organizations
-- UNION ALL SELECT 'users',              COUNT(*) FROM users
-- UNION ALL SELECT 'borrowers',          COUNT(*) FROM borrowers
-- UNION ALL SELECT 'financial_metrics',  COUNT(*) FROM financial_metrics
-- UNION ALL SELECT 'risk_outputs',       COUNT(*) FROM risk_outputs
-- UNION ALL SELECT 'news_articles',      COUNT(*) FROM news_articles
-- UNION ALL SELECT 'audit_logs',         COUNT(*) FROM audit_logs;
