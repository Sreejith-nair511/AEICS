# Setup Instructions - Aegis Credit Intelligence

## Step 1: Supabase Database Setup

1. Go to your Supabase project: https://lsomvmyqlsgtugwcflig.supabase.co

2. Navigate to **SQL Editor** in the left sidebar

3. Click **New Query**

4. Copy and paste the entire contents of `supabase/schema.sql`

5. Click **Run** to execute the schema

This will create:
- All tables (organizations, borrowers, financial_metrics, risk_outputs, etc.)
- Row Level Security (RLS) policies
- Indexes for performance
- Storage bucket for documents

## Step 2: Create Test Organization

Run this SQL in Supabase SQL Editor:

```sql
-- Create a test organization
INSERT INTO organizations (id, name) 
VALUES ('00000000-0000-0000-0000-000000000001', 'Demo NBFC Ltd')
RETURNING *;
```

## Step 3: Link Your Clerk User to Organization

After you sign up in the app, get your Clerk user ID and run:

```sql
-- Replace 'your_clerk_user_id' with your actual Clerk user ID
INSERT INTO user_organizations (user_id, organization_id, role)
VALUES ('your_clerk_user_id', '00000000-0000-0000-0000-000000000001', 'admin');
```

To find your Clerk user ID:
1. Sign in to the app
2. Open browser console
3. The middleware will log it, or check Clerk Dashboard

## Step 4: Seed Sample Data

Run this SQL to create sample borrowers:

```sql
-- Insert sample borrower
INSERT INTO borrowers (id, organization_id, company_name, industry, jurisdiction)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'TechVenture Corp',
  'Technology',
  'India'
);

-- Insert financial metrics
INSERT INTO financial_metrics (
  borrower_id, fiscal_year, revenue, ebitda, net_income,
  total_debt, equity, cash_flow, current_assets, current_liabilities,
  interest_expense, dscr, debt_equity_ratio
)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  2024,
  325.0,
  89.5,
  52.3,
  120.0,
  280.0,
  75.0,
  180.0,
  95.0,
  9.6,
  9.32,
  0.43
);

-- Add more borrowers
INSERT INTO borrowers (id, organization_id, company_name, industry, jurisdiction)
VALUES 
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'RetailChain Inc', 'Retail', 'India'),
  ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'HealthServe Solutions', 'Healthcare', 'India');

-- Add their financials
INSERT INTO financial_metrics (borrower_id, fiscal_year, revenue, ebitda, total_debt, equity, cash_flow, interest_expense, dscr, debt_equity_ratio)
VALUES 
  ('20000000-0000-0000-0000-000000000001', 2024, 215.0, 32.2, 95.0, 150.0, 28.5, 7.6, 4.24, 0.63),
  ('30000000-0000-0000-0000-000000000001', 2024, 420.0, 125.6, 85.0, 320.0, 95.0, 6.8, 18.47, 0.27);
```

## Step 5: Start the Application

```bash
pnpm dev
```

The app will run at: http://localhost:3000

## Step 6: Test the Flow

1. **Sign Up**: Go to http://localhost:3000
   - You'll be redirected to sign-in
   - Click "Sign up" and create an account
   - Use email or Google OAuth

2. **Link to Organization**: 
   - After signing up, get your Clerk user ID from Clerk Dashboard
   - Run the SQL from Step 3 to link your user to the organization

3. **View Borrowers**: 
   - Navigate to /borrowers
   - You should see the sample borrowers

4. **Run Underwriting**:
   - Click on a borrower
   - Click "Run Underwriting" (if you have analyst+ role)
   - This will calculate PD, LGD, EAD, Expected Loss

5. **Run Stress Test**:
   - Adjust the sliders for revenue shock, margin shock, interest shock
   - Click "Run Stress Test"
   - See the stressed metrics

6. **Generate CAM**:
   - Click "Generate CAM" (if you have underwriter+ role)
   - This will use Groq API to generate narrative
   - View the complete Credit Appraisal Memorandum

## Troubleshooting

### "User not associated with any organization"
- Make sure you ran the SQL from Step 3
- Check that the user_id matches your Clerk user ID exactly

### "No financial data available"
- Make sure you ran the seed data SQL from Step 4
- Check that borrower_id matches in financial_metrics table

### Groq API errors
- Check that GROQ_API_KEY is set in .env.local
- Verify the API key is valid
- Check Groq API rate limits

### RLS Policy errors
- Make sure you're signed in
- Check that user_organizations table has your user linked
- Verify organization_id matches between tables

## Role-Based Access

To change your role, update the user_organizations table:

```sql
UPDATE user_organizations 
SET role = 'admin'  -- or 'underwriter', 'analyst', 'viewer'
WHERE user_id = 'your_clerk_user_id';
```

Role permissions:
- **admin**: Full access, can change model parameters
- **underwriter**: Can approve loans, generate CAM
- **analyst**: Can run underwriting and stress tests
- **viewer**: Read-only access

## Next Steps

1. Add more borrowers through the UI (if you implement the form)
2. Test different stress scenarios
3. Generate CAM reports with Groq
4. View audit logs
5. Test multi-tenant isolation by creating another organization

## Production Deployment

For production deployment to Vercel:

1. Push code to GitHub
2. Connect to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

Environment variables needed:
- NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- CLERK_SECRET_KEY
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- GROQ_API_KEY
