-- Create Test Organization
-- Run this in Supabase SQL Editor

INSERT INTO organizations (id, name, created_at) 
VALUES (
  '550e8400-e29b-41d4-a716-446655440001', 
  'Test Bank',
  NOW()
)
ON CONFLICT (id) DO NOTHING;

-- Verify it was created
SELECT * FROM organizations;
