#!/bin/bash

# Complete Deployment Script for Session Tracker
# This script deploys the entire application from scratch

set -e  # Exit on error

NAMESPACE="${NAMESPACE:-session-tracker-prod}"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "=========================================="
echo "Session Tracker - Complete Deployment"
echo "=========================================="
echo ""
echo "📋 Target namespace: $NAMESPACE"
echo "📁 Project directory: $PROJECT_DIR"
echo ""

# Check if logged in to OpenShift
if ! oc whoami &> /dev/null; then
    echo "❌ Not logged in to OpenShift. Please login first."
    exit 1
fi

# Step 1: Create namespace if it doesn't exist
echo "1️⃣  Ensuring namespace exists..."
if ! oc get namespace $NAMESPACE &> /dev/null; then
    oc create namespace $NAMESPACE
    echo "✓ Namespace created"
else
    echo "✓ Namespace already exists"
fi
echo ""

# Step 2: Create PostgreSQL Secret
echo "2️⃣  Creating PostgreSQL secret..."
echo "⚠️  IMPORTANT: Please update the password in postgresql-secret.yaml before deploying to production!"
read -p "Have you updated the password in postgresql-secret.yaml? (yes/no): " confirm
if [[ "$confirm" != "yes" ]]; then
    echo "❌ Please update the password in openshift/postgresql-secret.yaml and run this script again."
    exit 1
fi
oc apply -f openshift/postgresql-secret.yaml -n $NAMESPACE
echo "✓ Secret created"
echo ""

# Step 3: Deploy PostgreSQL
echo "3️⃣  Deploying PostgreSQL..."
oc apply -f openshift/postgresql-pvc.yaml -n $NAMESPACE
oc apply -f openshift/postgresql-deployment.yaml -n $NAMESPACE
oc apply -f openshift/postgresql-service.yaml -n $NAMESPACE
echo "✓ PostgreSQL deployed"
echo ""

# Step 4: Wait for PostgreSQL to be ready
echo "4️⃣  Waiting for PostgreSQL to be ready..."
oc wait --for=condition=ready pod -l app=postgresql -n $NAMESPACE --timeout=120s
echo "✓ PostgreSQL is ready"
echo ""

# Step 5: Initialize database
echo "5️⃣  Initializing database..."
read -p "Do you want to initialize the database schema? (yes/no): " init_db
if [[ "$init_db" == "yes" ]]; then
    echo "Getting PostgreSQL pod name..."
    PG_POD=$(oc get pod -n $NAMESPACE -l app=postgresql -o jsonpath='{.items[0].metadata.name}')
    echo "Copying database initialization script..."
    oc cp "$PROJECT_DIR/clean_database.py" $NAMESPACE/$PG_POD:/tmp/clean_database.py
    echo "Running database initialization..."
    oc exec -n $NAMESPACE $PG_POD -- bash -c "export DATABASE_TYPE=postgresql DATABASE_HOST=localhost DATABASE_NAME=sessions DATABASE_USER=sessiontracker DATABASE_PASSWORD=\$(cat /tmp/postgresql-secret-password 2>/dev/null || echo 'CHANGE_ME_BEFORE_DEPLOY') && python3 /tmp/clean_database.py" || echo "⚠️  Manual database initialization may be required"
fi
echo ""

# Step 6: Create ImageStream and BuildConfig
echo "6️⃣  Creating ImageStream and BuildConfig..."
oc apply -f openshift/imagestream.yaml -n $NAMESPACE
oc apply -f openshift/buildconfig.yaml -n $NAMESPACE
echo "✓ BuildConfig created"
echo ""

# Step 7: Build application image
echo "7️⃣  Building application image..."
echo "Starting build from current directory..."
cd "$PROJECT_DIR"
oc start-build session-tracker --from-dir=. -n $NAMESPACE --follow
echo "✓ Build completed"
echo ""

# Step 8: Deploy application
echo "8️⃣  Deploying application..."
oc apply -f openshift/deployment-postgres.yaml -n $NAMESPACE
oc apply -f openshift/service.yaml -n $NAMESPACE
oc apply -f openshift/route.yaml -n $NAMESPACE
echo "✓ Application deployed"
echo ""

# Step 9: Wait for application to be ready
echo "9️⃣  Waiting for application pods to be ready..."
oc wait --for=condition=ready pod -l app=session-tracker -n $NAMESPACE --timeout=120s
echo "✓ Application is ready"
echo ""

# Step 10: Show deployment status
echo "🔟 Deployment Status:"
echo ""
echo "Pods:"
oc get pods -n $NAMESPACE
echo ""
echo "Services:"
oc get svc -n $NAMESPACE
echo ""
echo "Routes:"
oc get route -n $NAMESPACE
echo ""

# Step 11: Get application URL
echo "=========================================="
echo "✅ Deployment Complete!"
echo "=========================================="
echo ""
echo "Application URL:"
echo "https://$(oc get route session-tracker -n $NAMESPACE -o jsonpath='{.spec.host}')"
echo ""
echo "Next steps:"
echo "1. Access the application URL"
echo "2. Register the first user"
echo "3. Test the application"
echo ""
