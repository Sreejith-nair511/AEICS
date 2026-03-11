# Debugging Internal Server Error

## Quick Diagnosis

Visit this URL in your browser while logged in:
```
http://localhost:3000/api/debug/status
```

This will show you exactly what's wrong.

---

## Common Issues and Solutions

### 1. User Not Synced to Supabase

**Symptom**: Debug shows `userSynced: false`

**Solution**:
1. Visit: `http://localhost:3000/force-refresh`
2. This will sync your Clerk user to Supabase
3. Then go back to the dashboard

### 2. No Organization Assigned

**Symptom**: Debug shows `organizationId: null`

**Solution**:
1. Run this SQL in Supabase SQL Editor:

```sql
-- Create a test organization
INSERT INTO organizations (name) 
VALUES ('Test Organization')
RETURNING id;

-- Copy the returned ID, then update your user
-- Replace 'your-clerk-user-id' with your actual Clerk user ID
-- Replace 'org-id-from-above' with the organization ID
UPDATE users 
SET organization_id = 'org-id-from-above'
WHERE clerk_user_id = 'your-clerk-user-id';
```

Or use the quick setup script:
```sql
-- Run this in Supabase SQL Editor
-- (contents of create-test-org.sql)
```

### 3. No Borrowers in Database

**Symptom**: Debug shows `borrowerCount: 0`

**Solution**: This is actually OK! The dashboard will show empty state with zeros.

If you want test data:
```sql
-- Add a test borrower
INSERT INTO borrowers (organization_id, company_name, industry)
VALUES (
  'your-org-id',
  'Test Company Ltd',
  'Technology'
);

-- Add test financial metrics
INSERT INTO financial_metrics (
  borrower_id,
  fiscal_year,
  revenue,
  ebitda,
  total_debt,
  equity
)
VALUES (
  'borrower-id-from-above',
  2024,
  50000000,
  12000000,
  20000000,
  30000000
);

-- Add test risk output
INSERT INTO risk_outputs (
  borrower_id,
  pd,
  lgd,
  ead,
  expected_loss,
  risk_rating,
  recommended_limit,
  risk_premium,
  model_version
)
VALUES (
  'borrower-id-from-above',
  2.5,
  0.4,
  5000000,
  50000,
  'A',
  10000000,
  1.5,
  'v2.1'
);
```

### 4. Not Logged In

**Symptom**: Debug shows `clerkAuth: false`

**Solution**:
1. Go to: `http://localhost:3000/sign-in`
2. Sign in with your account
3. Then go back to dashboard

### 5. Supabase Connection Issue

**Symptom**: Debug shows connection error

**Solution**:
1. Check `.env.local` file has correct Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

2. Verify Supabase project is running
3. Check network connection

---

## Step-by-Step Debugging Process

### Step 1: Check Debug Status
```
http://localhost:3000/api/debug/status
```

### Step 2: Based on the response:

#### If `clerkAuth: false`
→ You're not logged in
→ Go to `/sign-in`

#### If `userSynced: false`
→ User not in Supabase
→ Go to `/force-refresh`

#### If `organizationId: null`
→ No organization assigned
→ Run SQL to create org and assign user

#### If `borrowerCount: 0`
→ No borrowers (this is OK)
→ Dashboard will show empty state
→ Optionally add test data

#### If all checks pass
→ Dashboard should work
→ If still error, check browser console

---

## Quick Fix Script

Run this in Supabase SQL Editor to set everything up:

```sql
-- 1. Create organization
INSERT INTO organizations (name) 
VALUES ('Test Organization')
ON CONFLICT DO NOTHING
RETURNING id;

-- 2. Get your Clerk user ID from debug endpoint
-- Then update user (replace YOUR_CLERK_USER_ID and ORG_ID)
UPDATE users 
SET organization_id = 'ORG_ID_FROM_STEP_1'
WHERE clerk_user_id = 'YOUR_CLERK_USER_ID';

-- 3. Add test borrower
INSERT INTO borrowers (organization_id, company_name, industry)
VALUES (
  'ORG_ID_FROM_STEP_1',
  'Acme Corporation',
  'Manufacturing'
)
RETURNING id;

-- 4. Add financial metrics (replace BORROWER_ID)
INSERT INTO financial_metrics (
  borrower_id, fiscal_year, revenue, ebitda, 
  total_debt, equity, cash_flow
)
VALUES (
  'BORROWER_ID_FROM_STEP_3',
  2024,
  100000000,  -- 10 Cr revenue
  25000000,   -- 2.5 Cr EBITDA
  40000000,   -- 4 Cr debt
  60000000,   -- 6 Cr equity
  15000000    -- 1.5 Cr cash flow
);

-- 5. Add risk output (replace BORROWER_ID)
INSERT INTO risk_outputs (
  borrower_id, pd, lgd, ead, expected_loss,
  risk_rating, recommended_limit, risk_premium, model_version
)
VALUES (
  'BORROWER_ID_FROM_STEP_3',
  2.3,          -- 2.3% PD
  0.4,          -- 40% LGD
  5000000000,   -- 50 Cr EAD
  46000000,     -- 46 L expected loss
  'A',          -- A rating
  7500000000,   -- 75 Cr limit
  1.8,          -- 1.8% risk premium
  'RBI NBFC v2.1'
);
```

---

## Browser Console Errors

Open browser console (F12) and look for errors:

### Common Console Errors:

1. **401 Unauthorized**
   - Not logged in or session expired
   - Solution: Sign in again

2. **403 Forbidden**
   - User doesn't have permission
   - Solution: Check user role in database

3. **404 Not Found**
   - API route doesn't exist
   - Solution: Check file structure

4. **500 Internal Server Error**
   - Server-side error
   - Solution: Check server logs

---

## Server Logs

If running dev server, check terminal for errors:

```bash
# Look for errors like:
Error fetching portfolio data: ...
Portfolio metrics API error: ...
```

---

## Still Not Working?

1. **Clear Next.js cache**:
```powershell
Remove-Item -Recurse -Force .next
```

2. **Restart dev server**:
```bash
# Stop server (Ctrl+C)
# Start again
npm run dev
```

3. **Check all environment variables**:
```bash
# .env.local should have:
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_GROQ_API_KEY=...
```

4. **Verify Supabase tables exist**:
```sql
-- Run in Supabase SQL Editor
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Should show:
-- audit_logs
-- borrowers
-- cam_reports
-- financial_metrics
-- organizations
-- risk_outputs
-- stress_scenarios
-- user_organizations
-- users
```

---

## Contact Points

If you see specific error messages, share:
1. Output from `/api/debug/status`
2. Browser console errors (F12)
3. Server terminal errors
4. Which step you're stuck on

This will help diagnose the exact issue quickly.
