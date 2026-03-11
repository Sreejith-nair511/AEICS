# Production Deployment Checklist

## Pre-Deployment

### Database Setup
- [ ] Supabase project created
- [ ] Run `supabase/schema.sql` to create all tables
- [ ] Run `scripts/seed-organizations.sql` to create organizations
- [ ] Verify RLS is enabled on all tables
- [ ] Test RLS policies with test queries
- [ ] Set up database backups
- [ ] Configure connection pooling if needed

### Authentication Setup
- [ ] Clerk application created
- [ ] Clerk environment variables configured
- [ ] Sign-in/sign-up URLs configured
- [ ] Webhook endpoints configured (if using)
- [ ] Test user created with metadata
- [ ] Verified user can sign in

### User Configuration
- [ ] All users have `role` in publicMetadata
- [ ] All users have `organizationId` in publicMetadata
- [ ] Organization IDs match Supabase organizations
- [ ] Test each role (admin, underwriter, analyst, viewer)
- [ ] Verify permission matrix works correctly

### Environment Variables
- [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` set
- [ ] `CLERK_SECRET_KEY` set (server-side only)
- [ ] `NEXT_PUBLIC_SUPABASE_URL` set
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` set
- [ ] `SUPABASE_SERVICE_ROLE_KEY` set (server-side only)
- [ ] `GROQ_API_KEY` set
- [ ] All secrets stored securely (not in git)
- [ ] Production URLs configured (not localhost)

## Security Verification

### Multi-Tenant Isolation
- [ ] Create two test organizations
- [ ] Create test users in each organization
- [ ] Create test borrowers in each organization
- [ ] Log in as User A, verify only see Org A data
- [ ] Try to access Org B borrower by ID (should 404)
- [ ] Check API responses don't leak cross-tenant data
- [ ] Verify RLS policies block cross-tenant queries

### Authentication & Authorization
- [ ] Unauthenticated users redirected to sign-in
- [ ] Users without metadata redirected to setup page
- [ ] Admin-only routes blocked for non-admins
- [ ] API routes return 401 for unauthenticated
- [ ] API routes return 403 for unauthorized
- [ ] Permission guards hide UI elements correctly
- [ ] Middleware protects all sensitive routes

### Audit Logging
- [ ] Run underwriting, verify audit log created
- [ ] Run stress test, verify audit log created
- [ ] Generate CAM, verify audit log created
- [ ] Check audit logs include organization_id
- [ ] Verify audit logs filtered by organization
- [ ] Test audit log API endpoint
- [ ] Confirm logs include user details

### Metric Validation
- [ ] Test with invalid PD (>100%), verify rejection
- [ ] Test with invalid capital utilization (>100%), verify rejection
- [ ] Test with incorrect EL formula, verify rejection
- [ ] Verify validation errors logged to console
- [ ] Check validation warnings appear for edge cases

## Functional Testing

### Core Features
- [ ] User can sign in successfully
- [ ] User profile displays correctly (name, role, org)
- [ ] Borrower list loads and displays
- [ ] Borrower detail page works
- [ ] Underwriting runs successfully
- [ ] Stress testing works
- [ ] CAM generation works
- [ ] Portfolio view displays
- [ ] Analytics page loads

### Role-Based Features
- [ ] Admin can access settings
- [ ] Admin can change model parameters
- [ ] Underwriter can approve loans
- [ ] Underwriter can generate CAM
- [ ] Analyst can run stress tests
- [ ] Analyst cannot approve loans
- [ ] Viewer can only view data
- [ ] Viewer cannot edit anything

### Error Handling
- [ ] Invalid borrower ID returns 404
- [ ] Missing permissions return 403
- [ ] Unauthenticated requests return 401
- [ ] Validation errors return 400 with details
- [ ] Server errors return 500 with message
- [ ] Error messages are user-friendly
- [ ] Errors logged to console/monitoring

## Performance

### Database
- [ ] Indexes created on all foreign keys
- [ ] Indexes on frequently queried columns
- [ ] Query performance acceptable (<500ms)
- [ ] Connection pooling configured
- [ ] Database size monitored

### API Routes
- [ ] API response times acceptable (<1s)
- [ ] No N+1 query problems
- [ ] Proper pagination implemented
- [ ] Caching strategy in place (if needed)

### Frontend
- [ ] Page load times acceptable (<3s)
- [ ] Images optimized
- [ ] Code splitting implemented
- [ ] Bundle size reasonable

## Monitoring & Logging

### Application Monitoring
- [ ] Error tracking configured (Sentry, etc.)
- [ ] Performance monitoring enabled
- [ ] Uptime monitoring configured
- [ ] Alert thresholds set

### Security Monitoring
- [ ] Failed login attempts tracked
- [ ] Permission denied errors monitored
- [ ] Cross-tenant access attempts logged
- [ ] Unusual activity alerts configured

### Audit Monitoring
- [ ] Audit log volume tracked
- [ ] Critical actions monitored
- [ ] Audit log retention policy set
- [ ] Audit log backup configured

## Documentation

### User Documentation
- [ ] User guide created
- [ ] Role descriptions documented
- [ ] Permission matrix shared
- [ ] FAQ created
- [ ] Support contact provided

### Developer Documentation
- [ ] API documentation complete
- [ ] Database schema documented
- [ ] Environment setup guide created
- [ ] Deployment process documented
- [ ] Troubleshooting guide available

### Compliance Documentation
- [ ] Security architecture documented
- [ ] Data flow diagrams created
- [ ] RLS policies documented
- [ ] Audit logging documented
- [ ] Compliance requirements mapped

## Deployment

### Pre-Deploy
- [ ] Code reviewed
- [ ] Tests passing
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Dependencies updated
- [ ] Security vulnerabilities checked
- [ ] Backup of current production taken

### Deploy
- [ ] Deploy to staging first
- [ ] Run smoke tests on staging
- [ ] Deploy to production
- [ ] Verify deployment successful
- [ ] Check application loads
- [ ] Test critical user flows

### Post-Deploy
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Verify audit logs working
- [ ] Test user sign-in
- [ ] Verify data isolation
- [ ] Check all integrations working

## Post-Deployment

### User Onboarding
- [ ] Send welcome emails
- [ ] Provide login instructions
- [ ] Share user guide
- [ ] Schedule training sessions
- [ ] Set up support channel

### Monitoring
- [ ] Monitor for 24 hours
- [ ] Check error logs daily
- [ ] Review audit logs weekly
- [ ] Monitor performance metrics
- [ ] Track user feedback

### Maintenance
- [ ] Schedule regular backups
- [ ] Plan for database maintenance
- [ ] Set up dependency updates
- [ ] Schedule security reviews
- [ ] Plan for scaling

## Rollback Plan

If issues occur:

1. **Immediate Actions**
   - [ ] Stop deployment
   - [ ] Assess impact
   - [ ] Notify stakeholders

2. **Rollback Steps**
   - [ ] Revert to previous version
   - [ ] Restore database if needed
   - [ ] Verify rollback successful
   - [ ] Test critical flows

3. **Post-Rollback**
   - [ ] Document what went wrong
   - [ ] Fix issues in development
   - [ ] Test thoroughly
   - [ ] Plan re-deployment

## Sign-Off

### Technical Lead
- [ ] Code review complete
- [ ] Security review complete
- [ ] Performance acceptable
- [ ] Documentation complete

### Product Owner
- [ ] Features working as expected
- [ ] User experience acceptable
- [ ] Business requirements met

### Security Officer
- [ ] Security requirements met
- [ ] Audit logging verified
- [ ] Data isolation confirmed
- [ ] Compliance requirements satisfied

### Operations
- [ ] Monitoring configured
- [ ] Backups working
- [ ] Alerts configured
- [ ] Runbook created

---

## Quick Reference

### Critical URLs
- Production: `https://your-domain.com`
- Staging: `https://staging.your-domain.com`
- Clerk Dashboard: `https://dashboard.clerk.com`
- Supabase Dashboard: `https://app.supabase.com`

### Emergency Contacts
- Technical Lead: [contact]
- DevOps: [contact]
- Security: [contact]
- Support: [contact]

### Key Metrics to Monitor
- Error rate: <1%
- Response time: <1s (p95)
- Uptime: >99.9%
- Failed auth attempts: <5/hour
- Permission denied: <10/hour

---

**Deployment Date**: _______________

**Deployed By**: _______________

**Approved By**: _______________
