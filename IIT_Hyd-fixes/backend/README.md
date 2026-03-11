# Aegis Credit Intelligence - Backend API

Production-grade institutional credit decisioning engine built with FastAPI.

## Architecture

```
backend/
├── app/
│   ├── api/              # API endpoints
│   │   ├── borrowers.py
│   │   ├── underwriting.py
│   │   ├── stress_testing.py
│   │   ├── portfolio.py
│   │   └── cam.py
│   ├── models/           # SQLAlchemy models
│   │   └── borrower.py
│   ├── schemas/          # Pydantic schemas
│   │   └── borrower.py
│   ├── services/         # Business logic
│   │   ├── risk_engine.py
│   │   ├── stress_testing.py
│   │   └── cam_generator.py
│   ├── database.py       # Database connection
│   └── main.py           # FastAPI app
├── requirements.txt
└── .env.example
```

## Setup

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Database

Create `.env` file:

```bash
cp .env.example .env
```

Update with your PostgreSQL credentials:

```
DATABASE_URL=postgresql://user:password@localhost:5432/aegis_credit
```

### 3. Initialize Database

```bash
# Create database
createdb aegis_credit

# Run migrations (if using Alembic)
alembic upgrade head
```

### 4. Run Server

```bash
uvicorn app.main:app --reload --port 8000
```

API will be available at: `http://localhost:8000`

API docs: `http://localhost:8000/docs`

## API Endpoints

### Borrowers
- `GET /api/borrowers` - List all borrowers
- `GET /api/borrowers/{id}` - Get borrower details
- `POST /api/borrowers` - Create borrower

### Underwriting
- `POST /api/underwriting/{borrower_id}` - Run risk assessment

### Stress Testing
- `POST /api/stress-testing/{borrower_id}` - Run custom stress scenario
- `GET /api/stress-testing/{borrower_id}/scenarios` - Run predefined scenarios

### Portfolio
- `GET /api/portfolio/summary` - Get portfolio metrics

### CAM
- `GET /api/cam/{borrower_id}` - Generate Credit Appraisal Memorandum

## Risk Engine

### PD Calculation
- Logistic regression approach
- Features: Leverage, Debt/Equity, DSCR, EBITDA Margin, Cash Flow
- Industry risk adjustments
- SHAP-like feature contributions

### LGD Calculation
- Industry-specific base LGD
- Collateral coverage adjustments

### Expected Loss
```
EL = PD × LGD × EAD
```

### Risk Ratings
- AAA: PD 0.0-0.5%
- AA: PD 0.5-1.5%
- A: PD 1.5-3.0%
- BBB: PD 3.0-5.0%
- BB: PD 5.0-10.0%
- B: PD 10.0-20.0%
- C: PD 20.0%+

## Stress Testing

Predefined scenarios:
- Mild Recession: -10% revenue, -2pp margin, +100bps rate
- Severe Recession: -25% revenue, -5pp margin, +200bps rate
- Industry Crisis: -35% revenue, -8pp margin, +300bps rate
- Rate Shock: +400bps rate only

## Production Deployment

### Docker

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Environment Variables

Required:
- `DATABASE_URL` - PostgreSQL connection string
- `SECRET_KEY` - JWT secret key
- `MODEL_VERSION` - Risk model version

Optional:
- `REDIS_URL` - Redis cache connection
- `ENVIRONMENT` - development/production

## Audit & Compliance

All risk assessments are logged in `audit_logs` table with:
- Action type
- Entity ID
- Model version
- Timestamp
- User

## Model Versioning

Risk model version tracked in:
- Environment variable: `MODEL_VERSION`
- Database: `risk_model_outputs.model_version`
- API responses: `model_version` field

## Testing

```bash
pytest tests/
```

## License

Proprietary - Aegis Credit Intelligence
