# Deployment Guide - Aegis Credit Intelligence

## Production Deployment Options

### Option 1: Docker Compose (Recommended for Single Server)

#### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+
- 4GB RAM minimum
- 20GB disk space

#### Steps

1. **Clone Repository**
```bash
git clone <repository-url>
cd aegis-credit-intelligence
```

2. **Configure Environment**
```bash
# Create .env file
cat > .env << EOF
POSTGRES_PASSWORD=your_secure_password_here
SECRET_KEY=your_secret_key_here_min_32_chars
EOF
```

3. **Build and Start Services**
```bash
docker-compose up -d
```

4. **Initialize Database**
```bash
# Run migrations
docker-compose exec backend alembic upgrade head

# Optional: Seed sample data
docker-compose exec backend python scripts/seed_data.py
```

5. **Verify Deployment**
```bash
# Check services
docker-compose ps

# Check logs
docker-compose logs -f

# Test API
curl http://localhost:8000/health

# Test Frontend
curl http://localhost:3000
```

#### Services
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- PostgreSQL: localhost:5432
- Redis: localhost:6379

### Option 2: Kubernetes (Recommended for Production Scale)

#### Prerequisites
- Kubernetes cluster 1.24+
- kubectl configured
- Helm 3.0+

#### Steps

1. **Create Namespace**
```bash
kubectl create namespace aegis-credit
```

2. **Deploy PostgreSQL**
```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm install postgres bitnami/postgresql \
  --namespace aegis-credit \
  --set auth.database=aegis_credit \
  --set auth.username=postgres \
  --set auth.password=<secure-password>
```

3. **Deploy Redis**
```bash
helm install redis bitnami/redis \
  --namespace aegis-credit \
  --set auth.enabled=false
```

4. **Deploy Backend**
```bash
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
```

5. **Deploy Frontend**
```bash
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
```

6. **Configure Ingress**
```bash
kubectl apply -f k8s/ingress.yaml
```

### Option 3: Cloud Platform Specific

#### AWS Deployment

**Using ECS Fargate:**

1. **Create ECR Repositories**
```bash
aws ecr create-repository --repository-name aegis-backend
aws ecr create-repository --repository-name aegis-frontend
```

2. **Build and Push Images**
```bash
# Backend
cd backend
docker build -t aegis-backend .
docker tag aegis-backend:latest <account-id>.dkr.ecr.<region>.amazonaws.com/aegis-backend:latest
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/aegis-backend:latest

# Frontend
cd ..
docker build -t aegis-frontend .
docker tag aegis-frontend:latest <account-id>.dkr.ecr.<region>.amazonaws.com/aegis-frontend:latest
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/aegis-frontend:latest
```

3. **Create RDS PostgreSQL Instance**
```bash
aws rds create-db-instance \
  --db-instance-identifier aegis-postgres \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --master-username postgres \
  --master-user-password <secure-password> \
  --allocated-storage 20
```

4. **Deploy to ECS**
- Create ECS cluster
- Create task definitions for backend and frontend
- Create services
- Configure Application Load Balancer

#### Google Cloud Platform

**Using Cloud Run:**

1. **Build and Push to GCR**
```bash
# Backend
cd backend
gcloud builds submit --tag gcr.io/<project-id>/aegis-backend

# Frontend
cd ..
gcloud builds submit --tag gcr.io/<project-id>/aegis-frontend
```

2. **Create Cloud SQL Instance**
```bash
gcloud sql instances create aegis-postgres \
  --database-version=POSTGRES_14 \
  --tier=db-f1-micro \
  --region=us-central1
```

3. **Deploy to Cloud Run**
```bash
# Backend
gcloud run deploy aegis-backend \
  --image gcr.io/<project-id>/aegis-backend \
  --platform managed \
  --region us-central1 \
  --add-cloudsql-instances <project-id>:us-central1:aegis-postgres

# Frontend
gcloud run deploy aegis-frontend \
  --image gcr.io/<project-id>/aegis-frontend \
  --platform managed \
  --region us-central1
```

## Environment Variables

### Backend Required
```bash
DATABASE_URL=postgresql://user:password@host:5432/aegis_credit
SECRET_KEY=<min-32-char-secret>
MODEL_VERSION=v2.1
```

### Backend Optional
```bash
REDIS_URL=redis://host:6379/0
ENVIRONMENT=production
LOG_LEVEL=INFO
```

### Frontend Required
```bash
NEXT_PUBLIC_API_URL=https://api.aegiscredit.com
```

## Database Migrations

### Initial Setup
```bash
cd backend
alembic upgrade head
```

### Create New Migration
```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
```

### Rollback
```bash
alembic downgrade -1
```

## Monitoring & Logging

### Health Checks
- Backend: `GET /health`
- Frontend: `GET /api/health`

### Logs
```bash
# Docker Compose
docker-compose logs -f backend
docker-compose logs -f frontend

# Kubernetes
kubectl logs -f deployment/aegis-backend -n aegis-credit
kubectl logs -f deployment/aegis-frontend -n aegis-credit
```

### Metrics
Recommended monitoring stack:
- Prometheus for metrics collection
- Grafana for visualization
- Loki for log aggregation

## Backup & Recovery

### Database Backup
```bash
# Docker Compose
docker-compose exec postgres pg_dump -U postgres aegis_credit > backup.sql

# Kubernetes
kubectl exec -it postgres-0 -n aegis-credit -- pg_dump -U postgres aegis_credit > backup.sql
```

### Database Restore
```bash
# Docker Compose
docker-compose exec -T postgres psql -U postgres aegis_credit < backup.sql

# Kubernetes
kubectl exec -i postgres-0 -n aegis-credit -- psql -U postgres aegis_credit < backup.sql
```

## Security Checklist

- [ ] Change default passwords
- [ ] Use strong SECRET_KEY (min 32 characters)
- [ ] Enable HTTPS/TLS
- [ ] Configure CORS properly
- [ ] Set up firewall rules
- [ ] Enable database encryption at rest
- [ ] Configure backup retention
- [ ] Set up monitoring and alerting
- [ ] Enable audit logging
- [ ] Implement rate limiting
- [ ] Use secrets management (AWS Secrets Manager, GCP Secret Manager, etc.)
- [ ] Regular security updates

## Performance Tuning

### Database
```sql
-- Create indexes
CREATE INDEX idx_borrower_industry ON borrowers(industry);
CREATE INDEX idx_risk_output_timestamp ON risk_model_outputs(timestamp DESC);
CREATE INDEX idx_risk_output_borrower ON risk_model_outputs(borrower_id);
```

### Backend
- Enable Redis caching for portfolio summary
- Use connection pooling (SQLAlchemy default: 5-20)
- Configure worker processes (uvicorn --workers 4)

### Frontend
- Enable Next.js caching
- Use CDN for static assets
- Enable image optimization
- Configure ISR (Incremental Static Regeneration)

## Scaling

### Horizontal Scaling
- Backend: Scale to multiple instances behind load balancer
- Frontend: Scale to multiple instances
- Database: Use read replicas for read-heavy workloads

### Vertical Scaling
- Increase CPU/RAM for compute-intensive risk calculations
- Increase database instance size for large portfolios

## Troubleshooting

### Backend Won't Start
```bash
# Check logs
docker-compose logs backend

# Common issues:
# - Database connection failed: Check DATABASE_URL
# - Port already in use: Change port mapping
# - Missing dependencies: Rebuild image
```

### Frontend Won't Connect to Backend
```bash
# Check NEXT_PUBLIC_API_URL
# Verify backend is accessible
curl http://backend:8000/health

# Check CORS configuration in backend
```

### Database Connection Issues
```bash
# Test connection
docker-compose exec backend python -c "from app.database import engine; engine.connect()"

# Check PostgreSQL logs
docker-compose logs postgres
```

## Support

For production deployment support:
- Email: devops@aegiscredit.com
- Documentation: https://docs.aegiscredit.com
- Status Page: https://status.aegiscredit.com
