# Deploy to OpenShift - Step by Step Guide

## 🎯 Simple 3-Step Deployment

Follow these steps **on your machine** to deploy to OpenShift.

---

## ✅ Step 1: Login to Your OpenShift Cluster

```bash
# Use the login command from your OpenShift console
oc login --token=sha256~YOUR_TOKEN_HERE --server=https://api.your-cluster.com:6443

# Verify you're logged in
oc whoami
```

**How to get your token:**
1. Go to your OpenShift web console
2. Click your username in top right
3. Click "Copy login command"
4. Click "Display Token"
5. Copy the full `oc login` command
6. Paste it in your terminal

---

## ✅ Step 2: Run the Deployment Script

```bash
# Navigate to the project directory
cd /Users/your-username/redgate

# Run the deployment script (choose a project name)
./deploy-to-openshift.sh session-tracker-prod
```

**The script will automatically:**
- ✅ Create OpenShift project
- ✅ Build container image
- ✅ Deploy PostgreSQL database
- ✅ Deploy your application
- ✅ Create HTTPS route
- ✅ Show you the URL

**Expected output:**
```
========================================
Session Tracker - OpenShift Deployment
========================================

[1/9] Checking OpenShift login...
✓ Logged in as: your-username

[2/9] Creating/switching to project: session-tracker-prod
✓ Creating new project

[3/9] Creating build configuration...
✓ Creating new build config

[4/9] Building container image...
This may take 2-3 minutes...
✓ Container image built successfully

[5/9] Updating deployment configurations...
✓ Configuration updated

[6/9] Deploying PostgreSQL database...
✓ PostgreSQL deployment created

Waiting for PostgreSQL to be ready...
✓ PostgreSQL is ready

[7/9] Deploying Session Tracker application...
✓ Application deployment created

Waiting for application to be ready...
✓ Application is ready

[8/9] Getting application URL...
✓ Route created

[9/9] Deployment Summary
========================================
✓ Deployment completed successfully!

Application URL: https://session-tracker-session-tracker-prod.apps.your-cluster.com

Next steps:
1. Open the URL in your browser
2. Register the first manager account
3. Share the URL with your team!
========================================
```

---

## ✅ Step 3: Access Your Application

```bash
# The script will show you the URL, something like:
https://session-tracker-session-tracker-prod.apps.your-cluster.com
```

1. **Open the URL** in your browser
2. **Register your manager account:**
   - Name: Your Name
   - Email: your-email@redhat.com
   - Password: (choose a secure password)
   - Team: Your Team Name
   - **Role: Manager** ← Important!
3. **Login and start using it!**

---

## 📋 Alternative: Manual Deployment (If Script Fails)

If the script doesn't work, do it manually:

### **Manual Step 1: Login**
```bash
oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443
```

### **Manual Step 2: Create Project**
```bash
oc new-project session-tracker-prod
```

### **Manual Step 3: Build Image**
```bash
cd /Users/your-username/redgate
oc new-build --name=session-tracker --binary --strategy=docker
oc start-build session-tracker --from-dir=. --follow
```

### **Manual Step 4: Update Config**
```bash
sed -i '' 's/YOUR_PROJECT/session-tracker-prod/g' openshift/deployment-postgres.yaml
```

### **Manual Step 5: Deploy PostgreSQL**
```bash
oc apply -f openshift/postgres-deployment.yaml
```

### **Manual Step 6: Wait for PostgreSQL**
```bash
oc wait --for=condition=available --timeout=300s deployment/postgresql
```

### **Manual Step 7: Deploy Application**
```bash
oc apply -f openshift/deployment-postgres.yaml
oc apply -f openshift/service.yaml
oc apply -f openshift/route.yaml
```

### **Manual Step 8: Get URL**
```bash
oc get route session-tracker
```

---

## 🔍 Verify Deployment

```bash
# Check all resources
oc get all

# Check pods (should show 2 running)
oc get pods

# Check route
oc get route session-tracker

# View application logs
oc logs deployment/session-tracker

# View PostgreSQL logs
oc logs deployment/postgresql
```

**Expected pods:**
```
NAME                               READY   STATUS
postgresql-xxxxx-xxxxx             1/1     Running
session-tracker-xxxxx-xxxxx        1/1     Running
```

---

## 🎯 Important Files Used (PostgreSQL Deployment)

When you run the deployment, these 4 files are used:

1. **`openshift/postgres-deployment.yaml`**
   - Creates PostgreSQL database pod
   - Creates PostgreSQL service
   - Creates persistent volume for database
   - Creates secret for database password

2. **`openshift/deployment-postgres.yaml`**
   - Creates your application pods
   - Connects to PostgreSQL
   - Sets environment variables

3. **`openshift/service.yaml`**
   - Exposes your application internally
   - Load balances between pods

4. **`openshift/route.yaml`**
   - Creates public HTTPS URL
   - Enables TLS/SSL

**NOT USED (these are for SQLite option):**
- ~~`openshift/deployment-sqlite.yaml`~~
- ~~`openshift/pvc.yaml`~~

---

## 🛟 Troubleshooting

### **Issue: "Not logged in to OpenShift"**
```bash
# Login again with your token
oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443
```

### **Issue: "Build failed"**
```bash
# Check build logs
oc logs build/session-tracker-1

# Retry build
oc start-build session-tracker --from-dir=. --follow
```

### **Issue: "Pods not starting"**
```bash
# Check pod status
oc get pods

# Check pod logs
POD_NAME=$(oc get pods -l app=session-tracker -o name | head -1)
oc logs $POD_NAME

# Check events
oc get events --sort-by='.lastTimestamp'
```

### **Issue: "Route not accessible"**
```bash
# Check route
oc get route session-tracker

# Check if pods are ready
oc get pods

# Check service endpoints
oc get endpoints session-tracker
```

### **Issue: "Database connection error"**
```bash
# Check PostgreSQL is running
oc get pods | grep postgresql

# Check PostgreSQL logs
oc logs deployment/postgresql

# Restart PostgreSQL
oc rollout restart deployment/postgresql
```

---

## 🔧 Useful Commands After Deployment

### **View Application:**
```bash
# Get URL
oc get route session-tracker -o jsonpath='{.spec.host}'

# Open in browser
open "https://$(oc get route session-tracker -o jsonpath='{.spec.host}')"
```

### **Scale Application:**
```bash
# Scale to 3 replicas for high availability
oc scale deployment/session-tracker --replicas=3

# Verify scaling
oc get pods -l app=session-tracker
```

### **View Logs:**
```bash
# Follow application logs
oc logs -f deployment/session-tracker

# View PostgreSQL logs
oc logs deployment/postgresql
```

### **Update Application:**
```bash
# Make code changes, then rebuild
cd /Users/your-username/redgate
git pull origin main
oc start-build session-tracker --from-dir=. --follow

# Deployment will auto-update, or force restart:
oc rollout restart deployment/session-tracker
```

### **Backup Database:**
```bash
# Backup PostgreSQL
POD=$(oc get pods -l app=postgresql -o name | head -1 | cut -d'/' -f2)
oc exec $POD -- pg_dump -U sessiontracker sessions > backup-$(date +%Y%m%d).sql
```

### **Delete Everything:**
```bash
# Delete the entire project (removes everything)
oc delete project session-tracker-prod
```

---

## ✅ Success Checklist

After deployment, verify:

- [ ] Can access the URL (https://...)
- [ ] Can register a new user
- [ ] Can login successfully
- [ ] Can create a session
- [ ] Can see Manager Dashboard (if registered as manager)
- [ ] Can export to Excel/CSV/PDF
- [ ] Multiple users can access simultaneously

---

## 🎯 Quick Summary

**What you need to do:**

1. Login to OpenShift: `oc login ...`
2. Run script: `./deploy-to-openshift.sh session-tracker-prod`
3. Wait ~5-10 minutes
4. Access the URL shown in output
5. Register manager account
6. Share with team!

**What files are used for PostgreSQL:**
- ✅ `postgres-deployment.yaml` (database)
- ✅ `deployment-postgres.yaml` (app)
- ✅ `service.yaml` (networking)
- ✅ `route.yaml` (public URL)

**What you DON'T need to do:**
- ❌ Share cluster credentials with anyone
- ❌ Manually edit YAML files (script does it)
- ❌ Configure database (auto-configured)
- ❌ Set up SSL (automatic)

---

**You can deploy this yourself in ~10 minutes! No credentials needed from you! 🚀**
