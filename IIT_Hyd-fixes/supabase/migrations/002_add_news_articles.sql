-- Create news_articles table
CREATE TABLE IF NOT EXISTS news_articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  borrower_id UUID NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  source TEXT,
  url TEXT,
  published_at TIMESTAMPTZ NOT NULL,
  sentiment_score DECIMAL(3,2), -- -1.00 to 1.00
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_news_articles_borrower ON news_articles(borrower_id);
CREATE INDEX idx_news_articles_org ON news_articles(organization_id);
CREATE INDEX idx_news_articles_published ON news_articles(published_at DESC);
CREATE INDEX idx_news_articles_created ON news_articles(created_at DESC);

-- Enable Row Level Security
ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view news for borrowers in their organization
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

-- RLS Policy: Analysts and above can insert news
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

-- RLS Policy: Analysts and above can delete news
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

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_news_articles_updated_at
  BEFORE UPDATE ON news_articles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
