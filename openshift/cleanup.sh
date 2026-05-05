#!/bin/bash

# Complete Cleanup Script for Session Tracker
# This script removes all resources from the namespace

NAMESPACE="${NAMESPACE:-session-tracker-prod}"

echo "=========================================="
echo "Session Tracker - Complete Cleanup"
echo "=========================================="
echo ""
echo "⚠️  WARNING: This will delete ALL resources in namespace: $NAMESPACE"
echo "This includes:"
echo "  - All deployments and pods"
echo "  - All services and routes"
echo "  - All builds and image streams"
echo "  - PostgreSQL database and persistent data"
echo "  - All secrets"
echo ""
read -p "Are you sure you want to continue? (type 'yes' to confirm): " confirm

if [[ "$confirm" != "yes" ]]; then
    echo "❌ Cleanup cancelled"
    exit 0
fi

# Check if logged in to OpenShift
if ! oc whoami &> /dev/null; then
    echo "❌ Not logged in to OpenShift. Please login first."
    exit 1
fi

echo ""
echo "Starting cleanup..."
echo ""

# Step 1: Delete application resources
echo "1️⃣  Deleting application resources..."
oc delete deployment/session-tracker -n $NAMESPACE --ignore-not-found=true
oc delete service/session-tracker -n $NAMESPACE --ignore-not-found=true
oc delete route/session-tracker -n $NAMESPACE --ignore-not-found=true
echo "✓ Application resources deleted"
echo ""

# Step 2: Delete builds and images
echo "2️⃣  Deleting builds and images..."
oc delete builds -n $NAMESPACE -l build=session-tracker --ignore-not-found=true
oc delete buildconfig/session-tracker -n $NAMESPACE --ignore-not-found=true
oc delete imagestream/session-tracker -n $NAMESPACE --ignore-not-found=true
echo "✓ Builds and images deleted"
echo ""

# Step 3: Delete PostgreSQL resources
echo "3️⃣  Deleting PostgreSQL resources..."
oc delete deployment/postgresql -n $NAMESPACE --ignore-not-found=true
oc delete service/postgresql -n $NAMESPACE --ignore-not-found=true
echo "✓ PostgreSQL deployment deleted"
echo ""

# Step 4: Delete PVC (this will delete all database data)
echo "4️⃣  Deleting persistent storage..."
read -p "⚠️  This will permanently delete all database data. Continue? (yes/no): " delete_pvc
if [[ "$delete_pvc" == "yes" ]]; then
    oc delete pvc/postgresql-pvc -n $NAMESPACE --ignore-not-found=true
    echo "✓ Persistent storage deleted"
else
    echo "⚠️  Persistent storage kept"
fi
echo ""

# Step 5: Delete secrets
echo "5️⃣  Deleting secrets..."
read -p "Do you want to delete secrets? (yes/no): " delete_secrets
if [[ "$delete_secrets" == "yes" ]]; then
    oc delete secret/postgresql-secret -n $NAMESPACE --ignore-not-found=true
    echo "✓ Secrets deleted"
else
    echo "⚠️  Secrets kept"
fi
echo ""

# Step 6: Clean up remaining resources
echo "6️⃣  Cleaning up remaining resources..."
oc delete replicaset -n $NAMESPACE -l app=session-tracker --ignore-not-found=true
oc delete replicaset -n $NAMESPACE -l app=postgresql --ignore-not-found=true
echo "✓ Cleanup complete"
echo ""

# Step 7: Show remaining resources
echo "7️⃣  Remaining resources in namespace:"
echo ""
oc get all -n $NAMESPACE
echo ""

echo "=========================================="
echo "✅ Cleanup Complete!"
echo "=========================================="
echo ""
echo "To completely remove the namespace, run:"
echo "  oc delete namespace $NAMESPACE"
echo ""
