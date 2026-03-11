# Quick Start Guide - Aegis Credit Intelligence

Get up and running in 5 minutes.

## Prerequisites

- Docker & Docker Compose installed
- 4GB RAM available
- Ports 3000, 8000, 5432 available

## Option 1: Docker Compose (Recommended)

### 1. Clone and Configure

```bash
# Clone repository
git clone <repository-url>
cd aegis-credit-intelligence

# Create environment file
cat > .env << EOF
POSTGRES_PASSWORD=aegis_secure_password
SECRET_KEY=your_secret_key_min_32_characters_long
EOF
```

### 2. Start Services

```bash
# Build and start all services
docker-compose up -d

# Wait for services to be ready (30-60 seconds)
docker-compose ps
```

### 3. Initialize Database

```bash
# Create tables
docker-compose exec backend alembic upgrade head

# Seed sample data
docker-compose exec backend python scripts/seed_data.py
```

### 4. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

### 5. Test the System

```bash
# Check backend health
curl http://localhost:8000/health

# Get borrowers
curl http://localhost:8000/api/borrowers

# Get portfolio summary
curl http://localhost:8000/api/portfolio/summary
```

## Option 2: Local Development

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Create database
createdb aegis_credit

# Run migrations
alembic upgrade head

# Seed data
python scripts/seed_data.py

# Start server
uvicorn app.main:app --reload --port 8000
```

Backend running at: http://localhost:8000

### Frontend Setup

```bash
# Install dependencies
pnpm install

# Configure environment
cp .env.local.example .env.local

# Start development server
pnpm dev
```

Frontend running at: http://localhost:3000

## Sample Data

After seeding, you'll have 6 borrowers:

1. **TechVenture Corp** (Technology) - Rating: AA
2. **RetailChain Inc** (Retail) - Rating: BBB
3. **HealthServe Solutions** (Healthcare) - Rating: A
4. **Energy Partners LLC** (Energy) - Rating: A
5. **Manufacturing Global** (Manufacturing) - Rating: BBB
6. **Finance Digital Systems** (Financial Services) - Rating: AA

## Key Features to Try

### 1. View Portfolio Dashboard
Navigate to: http://localhost:3000

See:
- Portfolio exposure
- Weighted PD
- Expected loss
- Risk distribution charts

### 2. Browse Borrowers
Navigate to: http://localhost:3000/borrowers

Features:
- Sortable table
- Search functionality
- PD trends with sparklines
- Utilization percentages

### 3. View Borrower Details
Click any borrower to see:
- Company overview
- Risk metrics
- Financial analysis
- Risk factor breakdown

### 4. Run Stress Test
API endpoint:
```bash
curl -X POST http://localhost:8000/api/stress-testing/1 \
  -H "Content-Type: application/json" \
  -d '{
    "revenue_shock": -15,
    "margin_shock": -3,
    "interest_shock": 150
  }'
```

### 5. Generate CAM
API endpoint:
```bash
curl http://localhost:8000/api/cam/1
```

### 6. Run Underwriting
API endpoint:
```bash
curl -X POST http://localhost:8000/api/underwriting/1
```

## API Examples

### Get All Borrowers
```bash
curl http://localhost:8000/api/borrowers
```

### Get Borrower Details
```bash
curl http://localhost:8000/api/borrowers/1
```

### Run Risk Assessment
```bash
curl -X POST http://localhost:8000/api/underwriting/1
```

### Run Predefined Stress Scenarios
```bash
curl http://localhost:8000/api/stress-testing/1/scenarios
```

### Get Portfolio Summary
```bash
curl http://localhost:8000/api/portfolio/summary
```

### Generate CAM
```bash
curl http://localhost:8000/api/cam/1
```

## Troubleshooting

### Port Already in Use
```bash
# Change ports in docker-compose.yml
# Frontend: "3001:3000"
# Backend: "8001:8000"
```

### Database Connection Failed
```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Restart services
docker-compose restart
```

### Backend Won't Start
```bash
# Check logs
docker-compose logs backend

# Rebuild
docker-compose build backend
docker-compose up -d backend
```

### Frontend Can't Connect to Backend
```bash
# Verify NEXT_PUBLIC_API_URL in .env.local
# Should be: http://localhost:8000

# Check backend is accessible
curl http://localhost:8000/health
```

## Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v
```

## Next Steps

1. **Explore the UI**: Navigate through all pages
2. **Test API**: Use the Swagger docs at http://localhost:8000/docs
3. **Review Code**: Check backend/app/services/ for risk engine logic
4. **Customize**: Modify risk model parameters in risk_engine.py
5. **Deploy**: Follow DEPLOYMENT.md for production setup

## Default Credentials

No authentication is configured by default. For production:
- Add JWT authentication
- Configure user roles
- Set up API keys

## Support

- **Documentation**: README.md, DEPLOYMENT.md, PROJECT_SUMMARY.md
- **API Docs**: http://localhost:8000/docs
- **Issues**: Check logs with `docker-compose logs`

## Quick Commands Reference

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart service
docker-compose restart backend

# Rebuild service
docker-compose build backend

# Execute command in container
docker-compose exec backend python scripts/seed_data.py

# Database backup
docker-compose exec postgres pg_dump -U postgres aegis_credit > backup.sql

# Database restore
docker-compose exec -T postgres psql -U postgres aegis_credit < backup.sql
```

---

**You're ready to go! Start exploring Aegis Credit Intelligence.**
