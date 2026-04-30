#!/bin/bash

# Cleanup and Fresh Deployment Script for Session Tracker
# This script cleans up all existing resources and deploys fresh

NAMESPACE="session-tracker-prod"

echo "=========================================="
echo "Session Tracker - Cleanup & Fresh Deploy"
echo "=========================================="
echo ""

# Check if logged in to OpenShift
if ! oc whoami &> /dev/null; then
    echo "❌ Not logged in to OpenShift. Please login first."
    exit 1
fi

echo "📋 Current namespace: $NAMESPACE"
echo ""

# Step 1: Delete old builds (keep build config)
echo "1️⃣  Cleaning old builds..."
oc delete builds -n $NAMESPACE -l app=session-tracker --field-selector status!=Running
echo "✓ Old builds deleted"
echo ""

# Step 2: Scale down deployment
echo "2️⃣  Scaling down deployment..."
oc scale deployment/session-tracker -n $NAMESPACE --replicas=0
sleep 5
echo "✓ Deployment scaled down"
echo ""

# Step 3: Delete old replicasets
echo "3️⃣  Cleaning old replicasets..."
oc delete replicaset -n $NAMESPACE -l app=session-tracker
echo "✓ Old replicasets deleted"
echo ""

# Step 4: Delete deployment
echo "4️⃣  Deleting deployment..."
oc delete deployment/session-tracker -n $NAMESPACE
sleep 3
echo "✓ Deployment deleted"
echo ""

# Step 5: Recreate deployment
echo "5️⃣  Creating fresh deployment..."
oc apply -f deployment-postgres.yaml -n $NAMESPACE
sleep 5
echo "✓ Deployment created"
echo ""

# Step 6: Wait for deployment to be ready
echo "6️⃣  Waiting for pods to be ready..."
oc wait --for=condition=ready pod -l app=session-tracker -n $NAMESPACE --timeout=120s
echo "✓ Pods are ready"
echo ""

# Step 7: Show status
echo "7️⃣  Current status:"
echo ""
oc get pods -n $NAMESPACE -l app=session-tracker
echo ""
oc get deployment -n $NAMESPACE session-tracker
echo ""

# Step 8: Get route URL
echo "8️⃣  Application URL:"
oc get route session-tracker -n $NAMESPACE -o jsonpath='{.spec.host}' && echo ""
echo ""

echo "=========================================="
echo "✅ Cleanup and deployment complete!"
echo "=========================================="
