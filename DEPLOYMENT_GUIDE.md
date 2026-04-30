# OpenShift Deployment Guide - RedGate Session Tracker

## 🚀 Quick Start - Deploy to OpenShift on AWS

This guide will help you deploy the Session Tracker to your OpenShift cluster on AWS.

---

## 📋 Prerequisites

### **1. Tools Required:**
```bash
# OpenShift CLI
oc version

# Docker or Podman
docker --version
# OR
podman --version

# Git
git --version
```

### **2. OpenShift Access:**
```bash
# Login to your OpenShift cluster
oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443

# Verify login
oc whoami
oc cluster-info
```

### **3. Create a Project:**
```bash
# Create new project (namespace)
oc new-project session-tracker

# OR use existing project
oc project session-tracker
```

---

## 🎯 Deployment Options

### **Option 1: Quick Testing (SQLite + Persistent Volume)** ⚡
- **Best for:** Testing, demos, small teams (<10 concurrent users)
- **Deployment time:** ~5-10 minutes
- **Scaling:** Limited (single replica)

### **Option 2: Production (PostgreSQL)** 🚀
- **Best for:** Production use, larger teams, long-term deployment
- **Deployment time:** ~10-15 minutes
- **Scaling:** Unlimited (multiple replicas)

---

## 📦 Option 1: Deploy with SQLite (Quick Testing)

### **Step 1: Build Container Image**

```bash
# Navigate to project directory
cd /Users/your-username/redgate

# Create a new build configuration
oc new-build --name=session-tracker --binary --strategy=docker

# Start the build from local directory
oc start-build session-tracker --from-dir=. --follow

# Verify build completed
oc get builds
```

### **Step 2: Update Deployment YAML**

Edit `openshift/deployment-sqlite.yaml` and replace `YOUR_PROJECT` with your actual project name:

```bash
# Quick replace command
sed -i 's/YOUR_PROJECT/session-tracker/g' openshift/deployment-sqlite.yaml
```

### **Step 3: Check Storage Class**

```bash
# Check available storage classes in your cluster
oc get storageclass

# If you see different storage class (not gp3-csi), update pvc.yaml
# Common options: gp2, gp3, gp3-csi, standard
```

Edit `openshift/pvc.yaml` if needed:
```yaml
storageClassName: gp3-csi  # Change to match your cluster
```

### **Step 4: Deploy Application**

```bash
# Deploy everything
oc apply -f openshift/pvc.yaml
oc apply -f openshift/deployment-sqlite.yaml
oc apply -f openshift/service.yaml
oc apply -f openshift/route.yaml

# Verify deployment
oc get pods
oc get svc
oc get route
```

### **Step 5: Get Application URL**

```bash
# Get the public URL
oc get route session-tracker

# Output will show something like:
# session-tracker-session-tracker.apps.your-cluster.com
```

### **Step 6: Access Application**

Open the URL in your browser:
```
https://session-tracker-session-tracker.apps.your-cluster.com
```

**✅ Done! You can now:**
- Register users
- Track sessions
- Export reports

---

## 🏭 Option 2: Deploy with PostgreSQL (Production)

### **Step 1: Build Container Image** (Same as Option 1)

```bash
cd /Users/your-username/redgate

oc new-build --name=session-tracker --binary --strategy=docker
oc start-build session-tracker --from-dir=. --follow
```

### **Step 2: Deploy PostgreSQL Database**

```bash
# IMPORTANT: Change the default password first!
# Edit openshift/postgres-deployment.yaml
# Change: database-password: "changeme123" to a secure password

# Deploy PostgreSQL
oc apply -f openshift/postgres-deployment.yaml

# Verify PostgreSQL is running
oc get pods | grep postgresql
oc logs deployment/postgresql
```

### **Step 3: Update Application Deployment**

```bash
# Replace YOUR_PROJECT in deployment-postgres.yaml
sed -i 's/YOUR_PROJECT/session-tracker/g' openshift/deployment-postgres.yaml

# Deploy application
oc apply -f openshift/deployment-postgres.yaml
oc apply -f openshift/service.yaml
oc apply -f openshift/route.yaml
```

### **Step 4: Initialize Database** 

The app will auto-create tables on first run. Verify:

```bash
# Check application logs
oc logs deployment/session-tracker

# Should see database initialization messages
```

### **Step 5: Get Application URL**

```bash
oc get route session-tracker
```

### **Step 6: Scale Application** (Optional)

```bash
# Scale to 3 replicas for high availability
oc scale deployment/session-tracker --replicas=3

# Verify scaling
oc get pods | grep session-tracker
```

**✅ Production deployment complete!**

---

## 🔧 Configuration

### **Environment Variables:**

For SQLite (deployment-sqlite.yaml):
```yaml
env:
- name: DATABASE
  value: "/app/data/sessions.db"
```

For PostgreSQL (deployment-postgres.yaml):
```yaml
env:
- name: DATABASE_TYPE
  value: "postgresql"
- name: DATABASE_HOST
  value: "postgresql"
- name: DATABASE_NAME
  value: "sessions"
- name: DATABASE_USER
  value: "sessiontracker"
- name: DATABASE_PASSWORD
  valueFrom:
    secretKeyRef:
      name: postgresql-secret
      key: database-password
```

### **Resource Limits:**

Default settings (adjust based on usage):
```yaml
resources:
  requests:
    memory: "256Mi"
    cpu: "100m"
  limits:
    memory: "512Mi"
    cpu: "500m"
```

For high traffic, increase:
```yaml
resources:
  requests:
    memory: "512Mi"
    cpu: "200m"
  limits:
    memory: "1Gi"
    cpu: "1000m"
```

---

## 📊 Monitoring & Health Checks

### **Check Application Status:**

```bash
# Pod status
oc get pods

# Deployment status
oc get deployment session-tracker

# Recent logs
oc logs deployment/session-tracker --tail=50

# Follow logs
oc logs -f deployment/session-tracker
```

### **Health Probes:**

The deployment includes:
- **Liveness Probe:** Restarts pod if unhealthy
- **Readiness Probe:** Removes pod from service if not ready

```yaml
livenessProbe:
  httpGet:
    path: /
    port: 5000
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /
    port: 5000
  initialDelaySeconds: 5
  periodSeconds: 5
```

---

## 🔐 Security

### **1. Change Database Password:**

For PostgreSQL, update the secret:
```bash
oc create secret generic postgresql-secret \
  --from-literal=database-password='YOUR_SECURE_PASSWORD' \
  --dry-run=client -o yaml | oc apply -f -

# Restart PostgreSQL to pick up new password
oc rollout restart deployment/postgresql
```

### **2. Enable TLS/HTTPS:**

The route automatically enables HTTPS:
```yaml
tls:
  termination: edge
  insecureEdgeTerminationPolicy: Redirect
```

### **3. Network Policies** (Optional):

```bash
# Create network policy to restrict access
oc apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: session-tracker-policy
spec:
  podSelector:
    matchLabels:
      app: session-tracker
  ingress:
  - from:
    - podSelector: {}
    ports:
    - protocol: TCP
      port: 5000
EOF
```

---

## 🔄 Updates & Rollouts

### **Update Application Code:**

```bash
# Make code changes in your local repository
git pull origin main

# Rebuild image
oc start-build session-tracker --from-dir=. --follow

# Deployment will automatically use new image
# OR force rollout:
oc rollout restart deployment/session-tracker

# Check rollout status
oc rollout status deployment/session-tracker

# Verify new version
oc get pods
```

### **Rollback if Needed:**

```bash
# View rollout history
oc rollout history deployment/session-tracker

# Rollback to previous version
oc rollout undo deployment/session-tracker

# Rollback to specific revision
oc rollout undo deployment/session-tracker --to-revision=2
```

---

## 💾 Backup & Restore

### **SQLite Backup:**

```bash
# Copy database from pod
POD_NAME=$(oc get pods -l app=session-tracker -o jsonpath='{.items[0].metadata.name}')
oc cp $POD_NAME:/app/data/sessions.db ./backup-$(date +%Y%m%d).db

# Restore
oc cp ./backup-20260430.db $POD_NAME:/app/data/sessions.db
oc rollout restart deployment/session-tracker
```

### **PostgreSQL Backup:**

```bash
# Backup database
POD_NAME=$(oc get pods -l app=postgresql -o jsonpath='{.items[0].metadata.name}')
oc exec $POD_NAME -- pg_dump -U sessiontracker sessions > backup-$(date +%Y%m%d).sql

# Restore
cat backup-20260430.sql | oc exec -i $POD_NAME -- psql -U sessiontracker sessions
```

---

## 📈 Scaling

### **Horizontal Scaling:**

```bash
# Scale application (PostgreSQL only)
oc scale deployment/session-tracker --replicas=5

# Auto-scaling based on CPU
oc autoscale deployment/session-tracker --min=2 --max=10 --cpu-percent=80
```

### **Vertical Scaling:**

Edit deployment YAML and increase resources:
```yaml
resources:
  requests:
    memory: "1Gi"
    cpu: "500m"
  limits:
    memory: "2Gi"
    cpu: "1000m"
```

```bash
oc apply -f openshift/deployment-postgres.yaml
```

---

## 🐛 Troubleshooting

### **Pod Not Starting:**

```bash
# Check pod events
oc describe pod <pod-name>

# Check logs
oc logs <pod-name>

# Check resource issues
oc get events --sort-by='.lastTimestamp'
```

### **Database Connection Issues:**

```bash
# For PostgreSQL, verify service
oc get svc postgresql

# Test connectivity from app pod
oc exec deployment/session-tracker -- nc -zv postgresql 5432

# Check PostgreSQL logs
oc logs deployment/postgresql
```

### **Route Not Accessible:**

```bash
# Check route
oc get route session-tracker

# Check service endpoints
oc get endpoints session-tracker

# Verify pods are ready
oc get pods -l app=session-tracker
```

### **Build Failures:**

```bash
# Check build logs
oc logs build/session-tracker-1

# Retry build
oc start-build session-tracker --from-dir=. --follow
```

---

## 📊 Performance Tuning

### **For High Traffic:**

1. **Use PostgreSQL** (not SQLite)
2. **Scale horizontally:**
   ```bash
   oc scale deployment/session-tracker --replicas=5
   ```
3. **Increase resources:**
   ```yaml
   resources:
     requests:
       memory: "512Mi"
       cpu: "250m"
     limits:
       memory: "1Gi"
       cpu: "1000m"
   ```
4. **Add caching** (future enhancement)

---

## 🎯 Production Checklist

Before going to production:

- [ ] Change PostgreSQL password
- [ ] Use PostgreSQL (not SQLite)
- [ ] Set replicas >= 2 for HA
- [ ] Configure resource limits appropriately
- [ ] Set up backup automation
- [ ] Configure monitoring/alerts
- [ ] Test failover scenarios
- [ ] Document recovery procedures
- [ ] Set up log aggregation
- [ ] Review security policies

---

## 📞 Support

### **Common Commands:**

```bash
# Full status check
oc get all

# Delete everything
oc delete all -l app=session-tracker
oc delete pvc session-tracker-pvc

# Fresh start
oc delete project session-tracker
oc new-project session-tracker
# Then redeploy from Step 1
```

### **Useful Resources:**

- OpenShift Docs: https://docs.openshift.com/
- PostgreSQL Docs: https://www.postgresql.org/docs/
- Project GitLab: git@github.com:your-username/redgate.git

---

## 🎉 Quick Reference

### **One-Command Deploy (SQLite):**

```bash
oc new-project session-tracker && \
cd /Users/your-username/redgate && \
oc new-build --name=session-tracker --binary --strategy=docker && \
oc start-build session-tracker --from-dir=. --follow && \
sed -i 's/YOUR_PROJECT/session-tracker/g' openshift/deployment-sqlite.yaml && \
oc apply -f openshift/pvc.yaml && \
oc apply -f openshift/deployment-sqlite.yaml && \
oc apply -f openshift/service.yaml && \
oc apply -f openshift/route.yaml && \
echo "Deployment complete! URL:" && \
oc get route session-tracker -o jsonpath='{.spec.host}' && echo
```

---

**Your application is ready to deploy to OpenShift! 🚀**

Choose Option 1 for quick testing or Option 2 for production use.
