-- Seed Organizations for Aegis Credit Intelligence
-- Run this in Supabase SQL Editor or via psql

-- Create demo organizations
INSERT INTO organizations (id, name, created_at) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'HDFC Bank', NOW()),
  ('550e8400-e29b-41d4-a716-446655440002', 'ICICI Bank', NOW()),
  ('550e8400-e29b-41d4-a716-446655440003', 'Axis Bank', NOW()),
  ('550e8400-e29b-41d4-a716-446655440004', 'State Bank of India', NOW()),
  ('550e8400-e29b-41d4-a716-446655440005', 'Kotak Mahindra Bank', NOW())
ON CONFLICT (id) DO NOTHING;

-- Verify organizations were created
SELECT id, name, created_at FROM organizations ORDER BY created_at;

-- Example: Create a demo borrower for HDFC Bank
-- (Replace organization_id with actual org ID from above)
INSERT INTO borrowers (
  organization_id,
  company_name,
  industry,
  jurisdiction,
  created_at
) VALUES (
  '550e8400-e29b-41d4-a716-446655440001',
  'Tech Innovations Pvt Ltd',
  'Technology',
  'India',
  NOW()
) RETURNING id, company_name, organization_id;

-- After running this, set up Clerk users with these organization IDs
-- Example metadata for Clerk:
-- {
--   "role": "admin",
--   "organizationId": "550e8400-e29b-41d4-a716-446655440001",
--   "organizationName": "HDFC Bank"
-- }
