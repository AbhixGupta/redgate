# Cleanup Guide - Remove OpenShift Deployment

## 🗑️ Cleanup Script

Use this script to **completely remove** your Session Tracker deployment from OpenShift.

---

## ⚠️ What Gets Deleted

When you run the cleanup script, **EVERYTHING** in the project will be permanently deleted:

- ✅ All pods (application and PostgreSQL)
- ✅ All deployments
- ✅ All services
- ✅ All routes (public URLs)
- ✅ **All database data** (all users, sessions, exports)
- ✅ All persistent volumes
- ✅ All secrets and configurations
- ✅ The entire OpenShift project/namespace

**⚠️ THIS CANNOT BE UNDONE!**

---

## 🚀 How to Use Cleanup Script

### **Step 1: Login to OpenShift**

```bash
oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443
```

### **Step 2: Run Cleanup Script**

```bash
cd /Users/your-username/redgate

./cleanup-openshift.sh session-tracker-prod
#                      ↑
#                      Your project name
```

### **Step 3: Confirm Deletion**

The script will show you what will be deleted and ask for confirmation:

```
[3/5] Listing resources to be deleted...

Project: session-tracker-prod

Resources that will be DELETED:
  • Pods: 2
  • Deployments: 2
  • Services: 2
  • Routes: 1
  • Persistent Volume Claims: 1
  • Secrets: 1

Pods:
  - postgresql-xxxxx-xxxxx
  - session-tracker-xxxxx-xxxxx

Routes (URLs):
  - https://session-tracker-session-tracker-prod.apps.cluster.com

⚠️  WARNING ⚠️
This will PERMANENTLY DELETE:
  • All application data
  • All database data (PostgreSQL)
  • All user sessions and accounts
  • All exported reports
  • The entire project/namespace

This action CANNOT be undone!

[4/5] Confirmation required...
Type the project name 'session-tracker-prod' to confirm deletion:
```

**Type the project name exactly** and press Enter.

**Then confirm again:**
```
Are you ABSOLUTELY sure? This will delete everything! (yes/no):
```

Type `yes` and press Enter.

### **Step 4: Wait for Completion**

```
[5/5] Deleting project and all resources...

Deleting project: session-tracker-prod
Waiting for project to be fully deleted...
This may take 30-60 seconds...
....................

========================================
✓ Cleanup Complete!
========================================

Successfully deleted:
  ✓ Project: session-tracker-prod
  ✓ All pods and containers
  ✓ All deployments and services
  ✓ All routes and URLs
  ✓ All persistent volumes and data
  ✓ All secrets and configurations

The application is now completely removed from OpenShift.
========================================
```

---

## 🔄 Redeploy After Cleanup

If you want to deploy again after cleanup:

```bash
./deploy-to-openshift.sh session-tracker-prod
```

This will create a **fresh installation** with:
- New database (empty)
- No users or sessions
- New URL (might be different)

---

## ⚡ Quick Cleanup Commands

### **Full Cleanup (Interactive):**
```bash
./cleanup-openshift.sh session-tracker-prod
```

### **Manual Cleanup (If Script Fails):**
```bash
# Delete the entire project
oc delete project session-tracker-prod

# Verify deletion
oc get projects | grep session-tracker
```

---

## 🛟 Cancel Cleanup

If you change your mind:

**During confirmation prompts:**
- Type anything other than the project name
- Type `no` when asked "Are you ABSOLUTELY sure?"
- Press Ctrl+C to cancel

**After deletion starts:**
- ❌ Cannot cancel once deletion begins
- Deletion takes 30-60 seconds to complete

---

## 📊 Check What Will Be Deleted (Without Deleting)

To see what exists in your project before cleanup:

```bash
# Login to OpenShift
oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443

# Switch to project
oc project session-tracker-prod

# View all resources
oc get all

# View pods
oc get pods

# View routes
oc get routes

# View persistent volumes
oc get pvc

# View database data size
oc exec deployment/postgresql -- psql -U sessiontracker -d sessions -c "SELECT pg_size_pretty(pg_database_size('sessions'));"
```

---

## 💾 Backup Before Cleanup

If you want to backup data before cleanup:

### **Backup PostgreSQL Database:**
```bash
# Get pod name
POD=$(oc get pods -l app=postgresql -o name | head -1 | cut -d'/' -f2)

# Backup database
oc exec $POD -- pg_dump -U sessiontracker sessions > backup-before-cleanup-$(date +%Y%m%d).sql

# Verify backup
ls -lh backup-before-cleanup-*.sql
```

### **Backup Entire Project Configuration:**
```bash
# Export all resources
oc get all -o yaml > project-backup-$(date +%Y%m%d).yaml
```

---

## 🎯 Common Use Cases

### **1. Clean Up Test Deployment:**
```bash
./cleanup-openshift.sh session-tracker-test
```

### **2. Clean Up Old Production:**
```bash
# Backup first
oc exec deployment/postgresql -- pg_dump -U sessiontracker sessions > backup.sql

# Then cleanup
./cleanup-openshift.sh session-tracker-prod
```

### **3. Clean Up All Session Tracker Projects:**
```bash
# List all projects
oc get projects | grep session-tracker

# Cleanup each one
./cleanup-openshift.sh session-tracker-dev
./cleanup-openshift.sh session-tracker-test
./cleanup-openshift.sh session-tracker-prod
```

---

## 🔍 Verify Cleanup Completed

After cleanup, verify everything is deleted:

```bash
# Check if project exists (should show error)
oc get project session-tracker-prod

# Expected output:
# Error from server (NotFound): projects.project.openshift.io "session-tracker-prod" not found

# Check your projects list
oc get projects

# The project should NOT appear in the list
```

---

## ❓ Troubleshooting

### **"Project not found" Error:**
**Meaning:** Project doesn't exist or already deleted  
**Action:** Nothing to clean up! ✓

### **"Not logged in" Error:**
```bash
oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443
```

### **Cleanup Stuck on "Waiting for project to be deleted":**
**Solution:**
```bash
# Press Ctrl+C to exit script
# Check project status
oc get project session-tracker-prod

# If it shows "Terminating", just wait
# It can take up to 2-3 minutes
```

### **Some Resources Not Deleting:**
```bash
# Force delete project
oc delete project session-tracker-prod --force --grace-period=0

# Or delete individual resources
oc delete all --all -n session-tracker-prod
oc delete pvc --all -n session-tracker-prod
oc delete secret --all -n session-tracker-prod
```

---

## 📝 Cleanup Checklist

Before running cleanup:

- [ ] Backed up database (if needed)
- [ ] Notified users (if in production)
- [ ] Exported important reports
- [ ] Documented the URL for future reference
- [ ] Have deployment script ready for redeployment (if needed)

After cleanup:

- [ ] Verified project is deleted: `oc get project session-tracker-prod`
- [ ] Checked no orphaned resources: `oc get pv | grep session-tracker`
- [ ] Cleaned up local backups (if not needed)

---

## 🎯 Quick Reference

| Task | Command |
|------|---------|
| **Cleanup everything** | `./cleanup-openshift.sh session-tracker-prod` |
| **List resources** | `oc get all -n session-tracker-prod` |
| **Manual delete** | `oc delete project session-tracker-prod` |
| **Backup database** | `oc exec deployment/postgresql -- pg_dump -U sessiontracker sessions > backup.sql` |
| **Check deletion** | `oc get project session-tracker-prod` |
| **Redeploy** | `./deploy-to-openshift.sh session-tracker-prod` |

---

## ⚠️ Important Notes

1. **No Undo:** Once deleted, data cannot be recovered
2. **Backup First:** Always backup production data before cleanup
3. **Notify Users:** Inform team members before deleting production
4. **URL Changes:** New deployment may have different URL
5. **Fresh Start:** All users need to re-register after redeployment

---

## 🔄 Alternative: Keep Project, Delete Resources

If you want to keep the project but delete resources:

```bash
# Switch to project
oc project session-tracker-prod

# Delete all deployments
oc delete deployment --all

# Delete all services
oc delete service --all

# Delete all routes
oc delete route --all

# Delete all PVCs (THIS DELETES DATA!)
oc delete pvc --all

# Delete all secrets
oc delete secret --all
```

**Note:** This is more complex than just deleting the project.

---

**The cleanup script will safely remove everything with confirmation prompts! 🗑️**
