# Docker Setup — Aegis Credit Intelligence

This folder documents all Docker configuration for the Aegis platform. The actual Docker files live at the root of the project (as required by Docker's build context rules), but everything you need to understand, run, and customise them is explained here.

---

## File Locations

| File | Location in repo | Purpose |
|------|-----------------|---------|
| `Dockerfile` | `/Dockerfile` | Builds the **Next.js frontend** image (multi-stage, Node 20 Alpine) |
| `backend/Dockerfile` | `/backend/Dockerfile` | Builds the **Python/FastAPI backend** image (Python 3.11 slim) |
| `docker-compose.yml` | `/docker-compose.yml` | Orchestrates all 4 services together (postgres, redis, backend, frontend) |

---

## Services Overview

```
┌─────────────────────────────────────────────┐
│              docker-compose.yml             │
│                                             │
│  ┌──────────┐   ┌──────────┐               │
│  │ postgres │   │  redis   │               │
│  │  :5432   │   │  :6379   │               │
│  └────┬─────┘   └────┬─────┘               │
│       │              │                     │
│  ┌────▼──────────────▼──────┐              │
│  │        backend           │              │
│  │   FastAPI / uvicorn      │              │
│  │         :8000            │              │
│  └────────────┬─────────────┘              │
│               │                            │
│  ┌────────────▼─────────────┐              │
│  │        frontend          │              │
│  │       Next.js 16         │              │
│  │         :3000            │              │
│  └──────────────────────────┘              │
└─────────────────────────────────────────────┘
```

| Service | Image | Port | Notes |
|---------|-------|------|-------|
| `postgres` | postgres:14-alpine | 5432 | Persisted via named volume |
| `redis` | redis:7-alpine | 6379 | Persisted via named volume |
| `backend` | Built from `./backend/Dockerfile` | 8000 | Waits for postgres + redis health checks |
| `frontend` | Built from `./Dockerfile` | 3000 | Waits for backend to start |

---

## Quick Start

### 1. Set environment variables

Create a `.env` file at the project root (next to `docker-compose.yml`):

```env
POSTGRES_PASSWORD=your_secure_password
SECRET_KEY=your_secret_key_min_32_characters_long
```

### 2. Build and start all services

```bash
docker-compose up -d
```

### 3. Initialise the database

```bash
# Run Alembic migrations
docker-compose exec backend alembic upgrade head

# (Optional) Seed sample data
docker-compose exec backend python scripts/seed_data.py
```

### 4. Access the application

| URL | What you get |
|-----|-------------|
| http://localhost:3000 | Frontend (Next.js) |
| http://localhost:8000 | Backend API |
| http://localhost:8000/docs | Swagger / OpenAPI docs |

---

## Frontend Dockerfile (`/Dockerfile`)

Uses a **3-stage multi-stage build** to keep the production image as small as possible:

```
Stage 1 — deps
  └─ node:20-alpine
  └─ Installs pnpm and all npm dependencies

Stage 2 — builder
  └─ Copies deps + source code
  └─ Runs `pnpm build` (Next.js production build)

Stage 3 — runner (final image)
  └─ node:20-alpine (no build tools)
  └─ Copies only: /public, .next/standalone, .next/static
  └─ Runs as non-root user `nextjs` (uid 1001)
  └─ Exposes port 3000
  └─ CMD: node server.js
```

**Key points:**
- Runs as a non-root system user for security
- Uses Next.js standalone output mode (smallest possible image)
- `NODE_ENV=production` is set at image build time

**Build the frontend image manually:**
```bash
docker build -t aegis-frontend .
```

**Run standalone:**
```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://localhost:8000 \
  aegis-frontend
```

---

## Backend Dockerfile (`/backend/Dockerfile`)

Single-stage build based on **Python 3.11 slim**:

```
Base: python:3.11-slim
  └─ Installs gcc + postgresql-client (for psycopg2 compilation)
  └─ Copies requirements.txt → pip install
  └─ Copies app source code
  └─ Exposes port 8000
  └─ CMD: uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Key points:**
- `--no-cache-dir` keeps image size down
- `postgresql-client` is included so you can run `psql` commands inside the container for debugging
- `apt-get` cache is cleaned after install (`rm -rf /var/lib/apt/lists/*`)

**Build the backend image manually:**
```bash
cd backend
docker build -t aegis-backend .
```

**Run standalone (needs a Postgres URL):**
```bash
docker run -p 8000:8000 \
  -e DATABASE_URL=postgresql://postgres:password@host:5432/aegis_credit \
  -e SECRET_KEY=your_secret_key \
  aegis-backend
```

---

## docker-compose.yml — Detailed Notes

### Environment variables

The compose file uses two required variables (set in `.env`):

| Variable | Used by | Description |
|----------|---------|-------------|
| `POSTGRES_PASSWORD` | postgres, backend | Database password. Defaults to `changeme` if not set — **always override in production** |
| `SECRET_KEY` | backend | App secret key, min 32 chars. Defaults to a placeholder — **always override in production** |

### Health checks

Both `postgres` and `redis` have health checks configured. The `backend` service uses `depends_on` with `condition: service_healthy`, meaning it won't start until the database and cache are fully ready. This prevents startup race conditions.

### Volumes

```yaml
volumes:
  postgres_data:   # Postgres data directory — survives container restarts
  redis_data:      # Redis AOF/RDB files — survives container restarts
```

Data is **not** lost when you run `docker-compose down`. To wipe everything and start fresh:
```bash
docker-compose down -v   # -v removes named volumes
```

### Restart policy

Both `backend` and `frontend` are set to `restart: unless-stopped`, so they automatically recover from crashes.

---

## Common Commands

```bash
# Start everything (detached)
docker-compose up -d

# Stop everything (keep volumes)
docker-compose down

# Stop everything AND wipe all data
docker-compose down -v

# View logs (all services)
docker-compose logs -f

# View logs for one service
docker-compose logs -f backend

# Restart a single service
docker-compose restart backend

# Rebuild a service image and restart
docker-compose build backend && docker-compose up -d backend

# Open a shell inside a running container
docker-compose exec backend bash
docker-compose exec frontend sh

# Run a one-off command
docker-compose exec backend python scripts/seed_data.py

# Check service health
docker-compose ps

# Database backup
docker-compose exec postgres pg_dump -U postgres aegis_credit > backup.sql

# Database restore
docker-compose exec -T postgres psql -U postgres aegis_credit < backup.sql
```

---

## Customising Ports

If ports 3000, 8000, 5432, or 6379 are already in use, change the left side of the port mapping in `docker-compose.yml`:

```yaml
# Format is: "HOST_PORT:CONTAINER_PORT"
ports:
  - "3001:3000"   # Frontend now at localhost:3001
  - "8001:8000"   # Backend now at localhost:8001
```

---

## Production Hardening Checklist

- [ ] Set strong `POSTGRES_PASSWORD` (not the default)
- [ ] Set strong `SECRET_KEY` (min 32 random characters)
- [ ] Put frontend and backend behind a reverse proxy (nginx / Caddy / Traefik)
- [ ] Terminate TLS at the reverse proxy, not the containers
- [ ] Restrict `ports` in compose for postgres and redis (remove public exposure)
- [ ] Use Docker secrets or a vault instead of `.env` files
- [ ] Set resource limits (`mem_limit`, `cpus`) on each service
- [ ] Enable Docker log rotation to prevent disk fill

---

## Troubleshooting

### Backend won't start
```bash
docker-compose logs backend
# Common causes:
# - DATABASE_URL wrong or postgres not ready yet
# - Missing SECRET_KEY
# - Python dependency failed to install (rebuild: docker-compose build backend)
```

### Frontend can't reach backend
```bash
# Verify NEXT_PUBLIC_API_URL points to the backend service name, not localhost
# Inside Docker network, use: http://backend:8000
# From your host browser, use: http://localhost:8000
```

### Database connection refused
```bash
docker-compose ps postgres          # Check it's running
docker-compose logs postgres        # Check for errors
docker-compose exec postgres pg_isready -U postgres   # Manual health check
```

### Want a completely clean slate
```bash
docker-compose down -v              # Remove containers + volumes
docker-compose build --no-cache     # Rebuild images from scratch
docker-compose up -d
```
