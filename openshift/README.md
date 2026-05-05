# Session Tracker - OpenShift Deployment

This directory contains all the necessary configuration files and scripts to deploy the Session Tracker application on OpenShift.

## Files Overview

### Application Resources
- **deployment-postgres.yaml** - Main application deployment configuration
- **service.yaml** - Service definition for the application
- **route.yaml** - Route configuration for external access
- **buildconfig.yaml** - Build configuration for creating container images
- **imagestream.yaml** - Image stream for storing built images

### PostgreSQL Resources
- **postgresql-deployment.yaml** - PostgreSQL database deployment
- **postgresql-service.yaml** - PostgreSQL service definition
- **postgresql-pvc.yaml** - Persistent volume claim for database storage
- **postgresql-secret.yaml** - Secret template for database password

### Deployment Scripts
- **complete-deploy.sh** - Full deployment script (deploys everything from scratch)
- **cleanup.sh** - Complete cleanup script (removes all resources)
- **cleanup-and-deploy.sh** - Quick redeploy script (for updating existing deployment)

## Deployment Instructions

### Prerequisites
1. OpenShift CLI (`oc`) installed and configured
2. Logged in to your OpenShift cluster: `oc login`
3. Docker or Podman installed (for building images)

### Initial Deployment

1. **Update the database password**
   ```bash
   # Edit openshift/postgresql-secret.yaml
   # Change "CHANGE_ME_BEFORE_DEPLOY" to a strong password
   ```

2. **Set your target namespace** (optional)
   ```bash
   export NAMESPACE=your-namespace-name
   # Default is: session-tracker-prod
   ```

3. **Run the complete deployment script**
   ```bash
   cd /path/to/redgate
   ./openshift/complete-deploy.sh
   ```

   This script will:
   - Create the namespace if needed
   - Deploy PostgreSQL with persistent storage
   - Create BuildConfig and ImageStream
   - Build the application image from your code
   - Deploy the application
   - Create the route for external access
   - Display the application URL

### Updating Existing Deployment

If you already have a deployment and just want to update the application code:

```bash
cd /path/to/redgate
./openshift/cleanup-and-deploy.sh
```

This script will:
- Scale down the deployment
- Delete old builds and pods
- Recreate the deployment with latest configuration
- Wait for pods to be ready
- Display the application URL

### Complete Cleanup

To remove all resources from the namespace:

```bash
cd /path/to/redgate
./openshift/cleanup.sh
```

⚠️ **WARNING**: This will delete all data including the PostgreSQL database!

### Manual Deployment Steps

If you prefer to deploy manually:

1. **Create namespace**
   ```bash
   oc new-project session-tracker-prod
   ```

2. **Deploy PostgreSQL**
   ```bash
   oc apply -f openshift/postgresql-secret.yaml
   oc apply -f openshift/postgresql-pvc.yaml
   oc apply -f openshift/postgresql-deployment.yaml
   oc apply -f openshift/postgresql-service.yaml
   ```

3. **Build application**
   ```bash
   oc apply -f openshift/imagestream.yaml
   oc apply -f openshift/buildconfig.yaml
   oc start-build session-tracker --from-dir=. --follow
   ```

4. **Deploy application**
   ```bash
   oc apply -f openshift/deployment-postgres.yaml
   oc apply -f openshift/service.yaml
   oc apply -f openshift/route.yaml
   ```

5. **Get application URL**
   ```bash
   oc get route session-tracker -o jsonpath='{.spec.host}'
   ```

## Configuration

### Environment Variables

The application deployment uses the following environment variables (defined in `deployment-postgres.yaml`):

- `SECRET_KEY` - Flask secret key for session management
- `DATABASE_TYPE` - Set to "postgresql"
- `DATABASE_HOST` - PostgreSQL service name
- `DATABASE_NAME` - Database name
- `DATABASE_USER` - Database username
- `DATABASE_PASSWORD` - Database password (from secret)

### Resource Limits

**Application:**
- Requests: 256Mi memory, 100m CPU
- Limits: 512Mi memory, 500m CPU

**PostgreSQL:**
- Requests: 256Mi memory, 100m CPU
- Limits: 512Mi memory, 500m CPU

### Storage

PostgreSQL uses a PersistentVolumeClaim with:
- Storage class: `gp3-csi` (AWS EBS)
- Size: 5Gi
- Access mode: ReadWriteOnce

## Troubleshooting

### Pods not starting
```bash
oc get pods -n session-tracker-prod
oc describe pod <pod-name> -n session-tracker-prod
oc logs <pod-name> -n session-tracker-prod
```

### Database connection issues
```bash
# Check PostgreSQL pod
oc get pods -l app=postgresql -n session-tracker-prod

# Check PostgreSQL logs
oc logs -l app=postgresql -n session-tracker-prod

# Test database connection
oc exec -it <postgresql-pod-name> -n session-tracker-prod -- psql -U sessiontracker -d sessions
```

### Build failures
```bash
# Check build logs
oc logs -f bc/session-tracker -n session-tracker-prod

# Retry build
oc start-build session-tracker --from-dir=. --follow
```

### Application not accessible
```bash
# Check route
oc get route session-tracker -n session-tracker-prod

# Check service
oc get svc session-tracker -n session-tracker-prod

# Check deployment
oc get deployment session-tracker -n session-tracker-prod
```

## Database Management

### Initialize/Clean Database

```bash
# Get PostgreSQL pod name
PG_POD=$(oc get pod -l app=postgresql -n session-tracker-prod -o jsonpath='{.items[0].metadata.name}')

# Copy and run clean script
oc cp clean_database.py session-tracker-prod/$PG_POD:/tmp/
oc exec -it $PG_POD -n session-tracker-prod -- bash -c "export DATABASE_TYPE=postgresql DATABASE_HOST=localhost DATABASE_NAME=sessions DATABASE_USER=sessiontracker DATABASE_PASSWORD=<your-password> && python3 /tmp/clean_database.py"
```

### Backup Database

```bash
# Get PostgreSQL pod name
PG_POD=$(oc get pod -l app=postgresql -n session-tracker-prod -o jsonpath='{.items[0].metadata.name}')

# Create backup
oc exec -it $PG_POD -n session-tracker-prod -- bash -c "pg_dump -U sessiontracker sessions" > backup.sql
```

### Restore Database

```bash
# Get PostgreSQL pod name
PG_POD=$(oc get pod -l app=postgresql -n session-tracker-prod -o jsonpath='{.items[0].metadata.name}')

# Restore from backup
cat backup.sql | oc exec -i $PG_POD -n session-tracker-prod -- bash -c "psql -U sessiontracker sessions"
```

## Scaling

### Scale Application

```bash
# Scale to 3 replicas
oc scale deployment/session-tracker --replicas=3 -n session-tracker-prod

# Auto-scale based on CPU
oc autoscale deployment/session-tracker --min=2 --max=5 --cpu-percent=80 -n session-tracker-prod
```

## Monitoring

### View Logs

```bash
# Application logs
oc logs -f -l app=session-tracker -n session-tracker-prod

# PostgreSQL logs
oc logs -f -l app=postgresql -n session-tracker-prod
```

### Check Status

```bash
# All resources
oc get all -n session-tracker-prod

# Specific resources
oc get pods,svc,route,deployment -n session-tracker-prod
```

## Security

### Update Database Password

1. Update the secret:
   ```bash
   oc create secret generic postgresql-secret \
     --from-literal=database-password='new-password' \
     -n session-tracker-prod \
     --dry-run=client -o yaml | oc apply -f -
   ```

2. Restart PostgreSQL:
   ```bash
   oc rollout restart deployment/postgresql -n session-tracker-prod
   ```

3. Restart application:
   ```bash
   oc rollout restart deployment/session-tracker -n session-tracker-prod
   ```

## Support

For issues or questions:
- Check the application logs
- Review the troubleshooting section
- Verify all pods are running and ready
- Ensure routes and services are properly configured
