# Aegis Credit Intelligence — Documentation Index

> **Start here.** This index maps every doc in the `docs/` folder so you can find what you need instantly.

---

## 📖 Project Overview

| File | Description |
|------|-------------|
| [README.md](./README.md) | Full project overview: features, tech stack, architecture, risk model, API reference, and roadmap |

---

## 01 · Getting Started

For anyone setting up or running the project for the first time.

| File | Description |
|------|-------------|
| [QUICKSTART.md](./01-getting-started/QUICKSTART.md) | Run the full stack in 5 minutes using Docker or local dev |
| [SETUP_INSTRUCTIONS.md](./01-getting-started/SETUP_INSTRUCTIONS.md) | Step-by-step: Supabase schema, test org creation, seeding data, first sign-in |
| [QUICK_TEST_SETUP.md](./01-getting-started/QUICK_TEST_SETUP.md) | Fastest path to a working test environment |
| [QUICK_FIX_GUIDE.md](./01-getting-started/QUICK_FIX_GUIDE.md) | Common setup problems and their fixes |
| [FIX_ACCOUNT_SETUP.md](./01-getting-started/FIX_ACCOUNT_SETUP.md) | Fix "Account Setup Required" screen and Clerk ↔ Supabase sync issues |

---

## 02 · Architecture & Features

Deep dives into how the platform works and how to extend it.

| File | Description |
|------|-------------|
| [DEVELOPER_QUICK_REFERENCE.md](./02-architecture-and-features/DEVELOPER_QUICK_REFERENCE.md) | Code patterns for auth, permissions, audit logging, metric validation — copy-paste ready |
| [COPILOT_USAGE_GUIDE.md](./02-architecture-and-features/COPILOT_USAGE_GUIDE.md) | Full guide to using and extending the AI Copilot (Groq / LLaMA) |
| [COPILOT_QUICK_REFERENCE.md](./02-architecture-and-features/COPILOT_QUICK_REFERENCE.md) | Quick cheat-sheet for Copilot prompts and API usage |
| [GOOGLE_NEWS_INTEGRATION_COMPLETE.md](./02-architecture-and-features/GOOGLE_NEWS_INTEGRATION_COMPLETE.md) | How the Google News + sentiment integration works |
| [PORTFOLIO_INTELLIGENCE_IMPLEMENTATION_PLAN.md](./02-architecture-and-features/PORTFOLIO_INTELLIGENCE_IMPLEMENTATION_PLAN.md) | Roadmap and technical plan for broker integrations (Zerodha, Groww) |
| [UI_REFACTORING_GUIDE.md](./02-architecture-and-features/UI_REFACTORING_GUIDE.md) | UI component structure, theme system, and refactoring guidelines |

---

## 03 · Security & Access Control

Everything about auth, RBAC, multi-tenancy, and production security.

| File | Description |
|------|-------------|
| [PRODUCTION_SECURITY_GUIDE.md](./03-security-and-access/PRODUCTION_SECURITY_GUIDE.md) | End-to-end security architecture: Clerk, Supabase RLS, RBAC, audit trail |
| [RBAC_GUIDE.md](./03-security-and-access/RBAC_GUIDE.md) | Role definitions and permission matrix (admin / underwriter / analyst / viewer) |
| [MIGRATION_GUIDE.md](./03-security-and-access/MIGRATION_GUIDE.md) | How to migrate from dev/demo setup to production multi-tenant security |
| [SECURITY_IMPLEMENTATION_SUMMARY.md](./03-security-and-access/SECURITY_IMPLEMENTATION_SUMMARY.md) | Summary of all security controls that have been implemented |
| [AUTH_REFINEMENT_COMPLETE.md](./03-security-and-access/AUTH_REFINEMENT_COMPLETE.md) | Auth system fixes: middleware, redirect loop resolution, Clerk metadata |

---

## 04 · Deployment

Guides for deploying to Vercel, Docker, Kubernetes, AWS, and GCP.

| File | Description |
|------|-------------|
| [DEPLOYMENT.md](./04-deployment/DEPLOYMENT.md) | All deployment options: Docker Compose, Kubernetes, AWS ECS, GCP Cloud Run |
| [DEPLOYMENT_CHECKLIST.md](./04-deployment/DEPLOYMENT_CHECKLIST.md) | Pre-launch checklist: security, performance, compliance, operations |
| [GIT_PUSH_INSTRUCTIONS.md](./04-deployment/GIT_PUSH_INSTRUCTIONS.md) | How to push the codebase to GitHub |
| [PUSH_COMPLETE.md](./04-deployment/PUSH_COMPLETE.md) | Confirmation notes from the last successful push |

### 🐳 Docker (`04-deployment/docker/`)

Everything specific to Docker — Dockerfile explanations, compose service map, commands, and production hardening tips.

| File | Description |
|------|-------------|
| [docker/DOCKER_README.md](./04-deployment/docker/DOCKER_README.md) | Full Docker guide: service map, both Dockerfiles explained, compose env vars, common commands, port customisation, and troubleshooting |

> **Actual Docker files** live at the project root (required by Docker's build context):
> - `/Dockerfile` — Frontend (Next.js, multi-stage, Node 20 Alpine)
> - `/backend/Dockerfile` — Backend (FastAPI, Python 3.11 slim)
> - `/docker-compose.yml` — Orchestrates postgres + redis + backend + frontend

---

## 05 · Status & Progress

Tracks what's done, what's in progress, and what's next.

| File | Description |
|------|-------------|
| [TODO.md](./05-status-and-progress/TODO.md) | **Current backlog** — prioritised task list with sprint plan and effort estimates |
| [PLATFORM_STATUS.md](./05-status-and-progress/PLATFORM_STATUS.md) | Feature completion checklist: what's working vs. what still needs real data |
| [PLATFORM_READY.md](./05-status-and-progress/PLATFORM_READY.md) | Confirms all systems are operational; includes color scheme and API endpoint list |
| [FINAL_STATUS.md](./05-status-and-progress/FINAL_STATUS.md) | Full production-readiness report: live features, architecture quality, deployment status |
| [COMPLETION_SUMMARY.md](./05-status-and-progress/COMPLETION_SUMMARY.md) | Session-level summary of what was completed and effort estimates for remaining phases |
| [PROJECT_SUMMARY.md](./05-status-and-progress/PROJECT_SUMMARY.md) | High-level project summary for stakeholders |
| [TRANSFORMATION_STATUS.md](./05-status-and-progress/TRANSFORMATION_STATUS.md) | Track record of the platform transformation from demo to production |
| [INTEGRATION_COMPLETE.md](./05-status-and-progress/INTEGRATION_COMPLETE.md) | Confirms all core integrations (Clerk, Supabase, Groq) are wired up |
| [IMPLEMENTATION_COMPLETE.md](./05-status-and-progress/IMPLEMENTATION_COMPLETE.md) | Notes on completed implementation milestones |
| [REAL_DATA_INTEGRATION_COMPLETE.md](./05-status-and-progress/REAL_DATA_INTEGRATION_COMPLETE.md) | Dashboard and borrowers pages now connected to live Supabase data |
| [SESSION_COMPLETE_SUMMARY.md](./05-status-and-progress/SESSION_COMPLETE_SUMMARY.md) | End-of-session notes and handoff context |
| [DEBUG_INTERNAL_ERROR.md](./05-status-and-progress/DEBUG_INTERNAL_ERROR.md) | Notes on debugging internal server errors; useful for troubleshooting |

---

## Suggested Reading Order

**New to the project?**
1. `README.md` → big picture
2. `01-getting-started/QUICKSTART.md` → get it running
3. `01-getting-started/SETUP_INSTRUCTIONS.md` → full DB + auth setup

**Running with Docker?**
1. `04-deployment/docker/DOCKER_README.md` → everything Docker in one place

**Building a feature?**
1. `02-architecture-and-features/DEVELOPER_QUICK_REFERENCE.md`
2. Relevant feature doc in `02-architecture-and-features/`

**Deploying to production?**
1. `03-security-and-access/PRODUCTION_SECURITY_GUIDE.md`
2. `03-security-and-access/MIGRATION_GUIDE.md`
3. `04-deployment/DEPLOYMENT.md`
4. `04-deployment/DEPLOYMENT_CHECKLIST.md`

**Checking project health?**
1. `05-status-and-progress/TODO.md`
2. `05-status-and-progress/PLATFORM_STATUS.md`
