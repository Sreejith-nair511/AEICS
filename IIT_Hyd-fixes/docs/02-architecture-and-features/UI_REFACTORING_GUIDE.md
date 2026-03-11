# UI Refactoring Implementation Guide

## Overview
This guide details the complete refactoring of Aegis Credit Intelligence into a premium, institutional-grade platform with proper route separation and distinctive UI.

## ✅ Completed

### 1. Route Group Architecture
- ✅ Created `app/(auth)/layout.tsx` - Minimal centered layout for auth
- ✅ Created `app/(auth)/sign-in/[[...sign-in]]/page.tsx` - Premium sign-in page
- ✅ Created `app/(auth)/sign-up/[[...sign-up]]/page.tsx` - Premium sign-up page
- ✅ Created `app/(protected)/layout.tsx` - Dashboard shell with sidebar + topbar
- ✅ Updated `app/layout.tsx` - Global providers only
- ✅ Updated `app/page.tsx` - Redirects to /dashboard

### 2. Institutional Components
- ✅ Created `components/layout/institutional-sidebar.tsx` - Dense, terminal-style sidebar
- ✅ Created `components/layout/institutional-topbar.tsx` - Minimal, status-focused topbar

## 🔄 Required File Moves

Move all protected pages into `(protected)` route group:

```bash
# Dashboard
mv app/page.tsx app/(protected)/dashboard/page.tsx

# Existing pages
mv app/analytics app/(protected)/analytics
mv app/borrowers app/(protected)/borrowers
mv app/cam-reports app/(protected)/cam-reports
mv app/portfolio app/(protected)/portfolio
mv app/settings app/(protected)/settings
mv app/stress-testing app/(protected)/stress-testing
mv app/underwriting app/(protected)/underwriting

# Keep these at root
# app/setup-required (needs to be accessible without full auth)
# app/api (API routes stay at root)
```

## 🎨 Design System Changes

### Color Palette (Institutional Dark)
```css
--slate-950: #020617  /* Background */
--slate-900: #0f172a  /* Surface 1 */
--slate-800: #1e293b  /* Surface 2 */
--slate-700: #334155  /* Surface 3 */
--slate-600: #475569  /* Borders */
--slate-500: #64748b  /* Muted text */
--slate-400: #94a3b8  /* Secondary text */
--slate-300: #cbd5e1  /* Primary text */
--slate-100: #f1f5f9  /* Emphasis */
```

### Typography
- **Headings**: Playfair Display (serif) - Institutional authority
- **Body**: Geist Sans - Clean readability
- **Data/Code**: Geist Mono - Terminal aesthetic

### Spacing
- Tighter than standard: 0.5rem base unit
- Dense information display
- Reduced card padding

### Components to Redesign

#### KPI Cards → Analytical Panels
**Before:**
```tsx
<Card className="p-6 rounded-lg">
  <h3>Total Exposure</h3>
  <p className="text-3xl">₹302 Cr</p>
</Card>
```

**After:**
```tsx
<div className="bg-slate-900/30 border border-slate-800/50 p-4">
  <div className="text-[10px] font-mono text-slate-600 tracking-widest mb-2">
    TOTAL EXPOSURE
  </div>
  <div className="text-2xl font-mono text-slate-100">₹302 Cr</div>
  <div className="text-xs text-slate-500 mt-1">+3.8% MoM</div>
</div>
```

#### Tables → Terminal Style
**Changes:**
- Reduce row height to 32px
- Remove alternating row colors
- Add subtle hover state
- Micro sparklines in cells
- Monospace for numbers
- Risk indicators: subtle color bars, not badges

#### Sidebar → Dense Navigation
**Changes:**
- Width: 224px → 224px (14rem)
- Section labels: 10px uppercase mono
- Active indicator: 2px vertical line (not background)
- Icons: 16px
- No hover backgrounds, only text color change

### Background Effects
```css
/* Subtle grid overlay */
.grid-overlay {
  background-image: 
    linear-gradient(rgba(148,163,184,0.01) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148,163,184,0.01) 1px, transparent 1px);
  background-size: 32px 32px;
}

/* Radial fade for depth */
.radial-fade {
  mask-image: radial-gradient(
    ellipse 80% 50% at 50% 50%,
    black,
    transparent
  );
}
```

## 📋 Implementation Checklist

### Phase 1: Route Structure (CRITICAL)
- [ ] Move all pages to `(protected)` route group
- [ ] Delete old `app/sign-in` and `app/sign-up` folders
- [ ] Update all internal links to use new paths
- [ ] Test auth flow: sign-in → dashboard
- [ ] Test unauthenticated redirect
- [ ] Verify sidebar doesn't appear on auth pages

### Phase 2: Update Middleware
```typescript
// middleware.ts
const isPublicRoute = createRouteMatcher([
  '/(auth)/(.*)',  // All auth routes
  '/api/(.*)',
  '/setup-required',
])

// Redirect authenticated users away from auth pages
if (userId && req.nextUrl.pathname.startsWith('/(auth)')) {
  return NextResponse.redirect(new URL('/dashboard', req.url))
}
```

### Phase 3: Redesign Dashboard
- [ ] Replace KPI cards with analytical panels
- [ ] Add grid background overlay
- [ ] Implement layered depth (Surface 1, 2, 3)
- [ ] Update chart colors to muted palette
- [ ] Add system status indicators

### Phase 4: Redesign Borrower Table
- [ ] Reduce row height
- [ ] Add micro sparklines
- [ ] Terminal-style risk indicators
- [ ] Footer with aggregate metrics
- [ ] Remove friendly badges

### Phase 5: Redesign Forms & Inputs
- [ ] Dark input backgrounds (slate-800)
- [ ] Subtle borders (slate-700)
- [ ] Monospace for numeric inputs
- [ ] Validation states: subtle, not bright

### Phase 6: Theme System
- [ ] Implement ThemeContext with 3 themes
- [ ] Add theme persistence (localStorage)
- [ ] Add theme selector in topbar
- [ ] Smooth transitions (no layout shift)

### Phase 7: Copilot Panel
- [ ] Right-side slide panel (not modal)
- [ ] Structured response format
- [ ] No chat bubbles
- [ ] Sectioned output: Risk Summary, Key Drivers, Concerns, Recommendations

### Phase 8: Polish
- [ ] Remove all rounded-lg (use rounded or rounded-sm)
- [ ] Replace emerald green with slate tones
- [ ] Update all badges to subtle style
- [ ] Add loading states (skeleton screens)
- [ ] Add empty states (not friendly, analytical)

## 🎯 Visual Identity Checklist

### Remove (Template Signals)
- ❌ Rounded 12px cards
- ❌ Green success pills
- ❌ Generic KPI card style
- ❌ Basic table UI
- ❌ Friendly empty states
- ❌ Bright accent colors
- ❌ Heavy shadows
- ❌ Playful icons

### Add (Institutional Signals)
- ✅ Subtle grid overlays
- ✅ Layered tonal depth
- ✅ Sharp typography hierarchy
- ✅ High-density layouts
- ✅ Monospace data display
- ✅ Micro sparklines
- ✅ System status indicators
- ✅ Terminal aesthetics
- ✅ Muted color palette
- ✅ Precise borders (0.5px)

## 🚀 Quick Start

1. **Move files to route groups:**
   ```bash
   # Create protected route group
   mkdir -p app/\(protected\)/dashboard
   
   # Move pages (do this for each page)
   mv app/borrowers app/\(protected\)/borrowers
   ```

2. **Update imports in moved files:**
   - No changes needed! Relative imports still work

3. **Test the flow:**
   - Visit `/` → should redirect to `/dashboard`
   - Visit `/sign-in` → should show auth page (no sidebar)
   - Sign in → should go to `/dashboard` (with sidebar)
   - Sign out → should go to `/sign-in`

4. **Update middleware:**
   - Add redirect for authenticated users on auth pages
   - Ensure `(auth)` routes are public

## 📚 Reference

### Inspiration
- Bloomberg Terminal
- Refinitiv Eikon
- Internal bank underwriting systems
- Proprietary trading platforms

### NOT Like
- Generic admin dashboards
- SaaS CRM templates
- Hackathon projects
- shadcn demos

### Feel
- Serious, not playful
- Dense, not spacious
- Analytical, not friendly
- Terminal, not web app
- Institutional, not startup

## 🔧 Troubleshooting

### Sidebar appears on auth pages
- Check route group structure
- Verify layout.tsx hierarchy
- Ensure (auth) has its own layout

### Redirects not working
- Check middleware matcher
- Verify Clerk configuration
- Test with browser devtools network tab

### Styles not applying
- Check Tailwind config includes new paths
- Verify CSS variables are defined
- Clear Next.js cache: `rm -rf .next`

## 📝 Notes

- Route groups `(auth)` and `(protected)` don't affect URLs
- URLs remain clean: `/sign-in`, `/dashboard`, `/borrowers`
- This is purely organizational for layouts
- Each route group can have its own layout.tsx
- Middleware still sees the actual URL paths

## Next Steps

1. Complete file moves
2. Test auth flow thoroughly
3. Redesign one page at a time
4. Get feedback on visual direction
5. Iterate on design system
6. Document component patterns
7. Create Storybook (optional)
