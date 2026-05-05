# Deployment Guide - RedGate Session Tracker v2.0

Complete deployment guide for Docker, Kubernetes, and cloud platforms.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Docker Deployment](#docker-deployment)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Cloud Platforms](#cloud-platforms)
- [Traditional Hosting](#traditional-hosting)
- [Environment Configuration](#environment-configuration)
- [Production Checklist](#production-checklist)
- [Monitoring & Logs](#monitoring--logs)
- [Backup & Recovery](#backup--recovery)

## 🔧 Prerequisites

### Required Software
- **Docker** 24+ (for Docker deployment)
- **Docker Compose** 2.0+ (for local/simple deployments)
- **kubectl** 1.28+ (for Kubernetes)
- **Node.js** 20+ (for traditional hosting)
- **PostgreSQL** 14+ (database)

### Required Accounts/Access
- GitLab/GitHub account (for CI/CD)
- Docker Hub account (for container registry)
- Cloud provider account (AWS/GCP/Azure - optional)
- Domain name and SSL certificate (production)

## 🐳 Docker Deployment

### Quick Start with Docker Compose

1. **Clone the repository:**
```bash
git clone <repository-url>
cd nodejs
```

2. **Create environment file:**
```bash
cp .env.example .env
# Edit .env with your production values
nano .env
```

3. **Start all services:**
```bash
docker-compose up -d
```

4. **Check service health:**
```bash
docker-compose ps
docker-compose logs -f
```

5. **Access the application:**
- Frontend: http://localhost:3000
- API: http://localhost:3001
- API Health: http://localhost:3001/health

### Manual Docker Commands

**Build images:**
```bash
# Build API
docker build -f docker/Dockerfile.api -t redgate-api:latest .

# Build Web
docker build -f docker/Dockerfile.web -t redgate-web:latest .
```

**Run containers:**
```bash
# Create network
docker network create redgate-network

# Run PostgreSQL
docker run -d \
  --name redgate-db \
  --network redgate-network \
  -e POSTGRES_DB=redgate_sessions \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=your_password \
  -v postgres_data:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:14-alpine

# Run API
docker run -d \
  --name redgate-api \
  --network redgate-network \
  -e DATABASE_URL=postgresql://postgres:your_password@redgate-db:5432/redgate_sessions \
  -e JWT_SECRET=your_jwt_secret \
  -e JWT_REFRESH_SECRET=your_refresh_secret \
  -p 3001:3001 \
  redgate-api:latest

# Run Web
docker run -d \
  --name redgate-web \
  --network redgate-network \
  -e NEXT_PUBLIC_API_URL=http://localhost:3001/api \
  -p 3000:3000 \
  redgate-web:latest
```

### Docker Compose Configuration

**Production docker-compose.override.yml:**
```yaml
version: '3.8'

services:
  api:
    environment:
      NODE_ENV: production
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M

  web:
    environment:
      NODE_ENV: production
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  db:
    volumes:
      - ./backups:/backups
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
```

## ☸️ Kubernetes Deployment

### Create Namespace
```bash
kubectl create namespace redgate
kubectl config set-context --current --namespace=redgate
```

### Database Deployment

**postgres-deployment.yaml:**
```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-pvc
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:14-alpine
        env:
        - name: POSTGRES_DB
          valueFrom:
            secretKeyRef:
              name: redgate-secrets
              key: postgres-db
        - name: POSTGRES_USER
          valueFrom:
            secretKeyRef:
              name: redgate-secrets
              key: postgres-user
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: redgate-secrets
              key: postgres-password
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
      volumes:
      - name: postgres-storage
        persistentVolumeClaim:
          claimName: postgres-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
spec:
  selector:
    app: postgres
  ports:
  - port: 5432
    targetPort: 5432
```

### API Deployment

**api-deployment.yaml:**
```yaml
apiVersion: apps/v1
kind:Deployment
metadata:
  name: redgate-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: redgate-api
  template:
    metadata:
      labels:
        app: redgate-api
    spec:
      containers:
      - name: api
        image: your-registry/redgate-api:latest
        envFrom:
        - configMapRef:
            name: redgate-config
        - secretRef:
            name: redgate-secrets
        ports:
        - containerPort: 3001
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: redgate-api
spec:
  selector:
    app: redgate-api
  ports:
  - port: 3001
    targetPort: 3001
  type: ClusterIP
```

### Web Deployment

**web-deployment.yaml:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redgate-web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: redgate-web
  template:
    metadata:
      labels:
        app: redgate-web
    spec:
      containers:
      - name: web
        image: your-registry/redgate-web:latest
        env:
        - name: NEXT_PUBLIC_API_URL
          value: "https://api.yourdomain.com/api"
        ports:
        - containerPort: 3000
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
---
apiVersion: v1
kind: Service
metadata:
  name: redgate-web
spec:
  selector:
    app: redgate-web
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
```

### Secrets & ConfigMaps

**Create secrets:**
```bash
kubectl create secret generic redgate-secrets \
  --from-literal=postgres-db=redgate_sessions \
  --from-literal=postgres-user=postgres \
  --from-literal=postgres-password=your_secure_password \
  --from-literal=jwt-secret=your_jwt_secret \
  --from-literal=jwt-refresh-secret=your_refresh_secret
```

**Create ConfigMap:**
```bash
kubectl create configmap redgate-config \
  --from-literal=NODE_ENV=production \
  --from-literal=API_PORT=3001
```

### Deploy to Kubernetes

```bash
kubectl apply -f k8s/postgres-deployment.yaml
kubectl apply -f k8s/api-deployment.yaml
kubectl apply -f k8s/web-deployment.yaml
```

## ☁️ Cloud Platforms

### AWS (Elastic Beanstalk + RDS)

1. **Create RDS PostgreSQL instance**
2. **Create Elastic Beanstalk application**
3. **Deploy using Docker Compose:**

```bash
eb init redgate-app
eb create redgate-prod --database
eb deploy
```

### Google Cloud (Cloud Run + Cloud SQL)

```bash
# Build and push images
gcloud builds submit --tag gcr.io/PROJECT_ID/redgate-api
gcloud builds submit --tag gcr.io/PROJECT_ID/redgate-web

# Deploy API
gcloud run deploy redgate-api \
  --image gcr.io/PROJECT_ID/redgate-api \
  --add-cloudsql-instances PROJECT_ID:REGION:INSTANCE \
  --set-env-vars DATABASE_URL=postgresql://...

# Deploy Web
gcloud run deploy redgate-web \
  --image gcr.io/PROJECT_ID/redgate-web \
  --set-env-vars NEXT_PUBLIC_API_URL=https://redgate-api-xxx.run.app/api
```

### Azure (App Service + Azure Database)

```bash
# Create resource group
az group create --name redgate-rg --location eastus

# Create PostgreSQL
az postgres server create \
  --resource-group redgate-rg \
  --name redgate-db \
  --admin-user postgres \
  --admin-password YourPassword

# Deploy containers
az webapp create \
  --resource-group redgate-rg \
  --plan redgate-plan \
  --name redgate-api \
  --deployment-container-image-name your-registry/redgate-api
```

## 🖥️ Traditional Hosting (VPS/Dedicated Server)

### Requirements
- Ubuntu 22.04 LTS (or similar)
- 4GB RAM minimum
- 20GB disk space
- Nginx (reverse proxy)
- SSL certificate

### Installation Steps

1. **Install Node.js:**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. **Install PostgreSQL:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo -u postgres createuser sessiontracker
sudo -u postgres createdb redgate_sessions
```

3. **Clone and build:**
```bash
git clone <repository-url>
cd nodejs
npm install
npm run build
```

4. **Setup PM2:**
```bash
sudo npm install -g pm2

# Start API
cd apps/api
pm2 start dist/index.js --name redgate-api

# Start Web
cd apps/web
pm2 start npm --name redgate-web -- start

# Save PM2 config
pm2 save
pm2 startup
```

5. **Configure Nginx:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:3001/api;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 🔐 Environment Configuration

### Required Environment Variables

**Production `.env`:**
```bash
# Database
POSTGRES_DB=redgate_sessions
POSTGRES_USER=postgres
POSTGRES_PASSWORD=STRONG_PASSWORD_HERE
DATABASE_URL=postgresql://postgres:PASSWORD@db:5432/redgate_sessions

# JWT (Generate with: openssl rand -base64 32)
JWT_SECRET=RANDOM_32_CHAR_STRING
JWT_REFRESH_SECRET=ANOTHER_RANDOM_32_CHAR_STRING
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# API
NODE_ENV=production
API_PORT=3001
ALLOWED_ORIGINS=https://yourdomain.com

# Web
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

### Security Best Practices

1. **Use strong passwords** (min 32 characters)
2. **Rotate JWT secrets** regularly
3. **Enable SSL/TLS** everywhere
4. **Restrict CORS origins** to your domain only
5. **Use environment-specific configs**
6. **Never commit `.env` files** to git

## ✅ Production Checklist

Before deploying to production:

- [ ] Update all environment variables
- [ ] Generate strong JWT secrets
- [ ] Configure SSL certificates
- [ ] Setup database backups
- [ ] Configure monitoring/logging
- [ ] Test all critical paths
- [ ] Setup error tracking (Sentry)
- [ ] Configure rate limiting
- [ ] Enable health checks
- [ ] Setup auto-scaling (if cloud)
- [ ] Configure CDN (if needed)
- [ ] Test disaster recovery
- [ ] Document runbooks
- [ ] Train operations team

## 📊 Monitoring & Logs

### Docker Logs
```bash
# View logs
docker-compose logs -f

# View specific service
docker-compose logs -f api

# Export logs
docker-compose logs > logs.txt
```

### PM2 Logs
```bash
pm2 logs
pm2 logs redgate-api
pm2 logs redgate-web --lines 100
```

### Health Checks
```bash
# API Health
curl http://localhost:3001/health

# Expected response:
{
  "status": "ok",
  "timestamp": "2026-05-05T10:30:00.000Z",
  "environment": "production"
}
```

## 💾 Backup & Recovery

### Database Backup

**Automated backup script:**
```bash
#!/bin/bash
BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/redgate_backup_$TIMESTAMP.sql"

# Create backup
docker exec redgate-db pg_dump -U postgres redgate_sessions > $BACKUP_FILE

# Compress
gzip $BACKUP_FILE

# Delete backups older than 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_FILE.gz"
```

**Restore from backup:**
```bash
gunzip backup.sql.gz
docker exec -i redgate-db psql -U postgres redgate_sessions < backup.sql
```

### Setup Automated Backups

**Add to crontab:**
```bash
# Daily backup at 2 AM
0 2 * * * /path/to/backup-script.sh
```

## 🔄 Updates & Rollbacks

### Update Application

```bash
# Pull latest changes
git pull origin main

# Rebuild images
docker-compose build

# Restart services (zero-downtime)
docker-compose up -d
```

### Rollback

```bash
# Rollback to previous version
docker-compose down
docker-compose up -d <previous-image-tag>

# Or restore from backup
docker exec -i redgate-db psql -U postgres redgate_sessions < backup.sql
```

## 📞 Support & Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Find process using port
lsof -i :3000
kill -9 <PID>
```

**Database connection failed:**
- Check DATABASE_URL is correct
- Ensure PostgreSQL is running
- Verify network connectivity

**Application won't start:**
- Check logs: `docker-compose logs`
- Verify environment variables
- Check disk space: `df -h`

---

**Last Updated:** May 2026  
**Version:** 2.0.0  
**Status:** Production Ready
