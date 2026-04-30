#!/bin/bash
#
# OpenShift Deployment Script for Session Tracker (PostgreSQL)
#
# Prerequisites:
# 1. You must be logged in to OpenShift: oc login --token=... --server=...
# 2. Run this script from the redgate directory
#
# Usage:
#   ./deploy-to-openshift.sh <project-name>
#
# Example:
#   ./deploy-to-openshift.sh session-tracker-prod
#

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if project name is provided
if [ -z "$1" ]; then
    echo -e "${RED}Error: Project name required${NC}"
    echo "Usage: $0 <project-name>"
    echo "Example: $0 session-tracker-prod"
    exit 1
fi

PROJECT_NAME=$1

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Session Tracker - OpenShift Deployment${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check if oc is installed
if ! command -v oc &> /dev/null; then
    echo -e "${RED}Error: OpenShift CLI (oc) is not installed${NC}"
    echo "Please install it first: https://docs.openshift.com/container-platform/latest/cli_reference/openshift_cli/getting-started-cli.html"
    exit 1
fi

# Check if logged in
echo -e "${YELLOW}[1/9] Checking OpenShift login...${NC}"
if ! oc whoami &> /dev/null; then
    echo -e "${RED}Error: Not logged in to OpenShift${NC}"
    echo "Please login first:"
    echo "  oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443"
    exit 1
fi

CURRENT_USER=$(oc whoami)
echo -e "${GREEN}✓ Logged in as: $CURRENT_USER${NC}"
echo ""

# Create or switch to project
echo -e "${YELLOW}[2/9] Creating/switching to project: $PROJECT_NAME${NC}"
if oc get project $PROJECT_NAME &> /dev/null; then
    echo -e "${GREEN}✓ Project exists, switching to it${NC}"
    oc project $PROJECT_NAME
else
    echo -e "${GREEN}✓ Creating new project${NC}"
    oc new-project $PROJECT_NAME --description="Remote Session Time Tracker" --display-name="Session Tracker"
fi
echo ""

# Build container image
echo -e "${YELLOW}[3/9] Creating build configuration...${NC}"
if oc get bc/session-tracker &> /dev/null; then
    echo -e "${GREEN}✓ Build config exists${NC}"
else
    echo -e "${GREEN}✓ Creating new build config${NC}"
    oc new-build --name=session-tracker --binary --strategy=docker
fi
echo ""

echo -e "${YELLOW}[4/9] Building container image...${NC}"
echo -e "${BLUE}This may take 2-3 minutes...${NC}"
oc start-build session-tracker --from-dir=. --follow
echo -e "${GREEN}✓ Container image built successfully${NC}"
echo ""

# Update deployment files with project name
echo -e "${YELLOW}[5/9] Updating deployment configurations...${NC}"
sed "s/YOUR_PROJECT/$PROJECT_NAME/g" openshift/deployment-postgres.yaml > /tmp/deployment-postgres-temp.yaml
echo -e "${GREEN}✓ Configuration updated${NC}"
echo ""

# Deploy PostgreSQL
echo -e "${YELLOW}[6/9] Deploying PostgreSQL database...${NC}"
oc apply -f openshift/postgres-deployment.yaml
echo -e "${GREEN}✓ PostgreSQL deployment created${NC}"
echo ""

# Wait for PostgreSQL to be ready
echo -e "${YELLOW}Waiting for PostgreSQL to be ready...${NC}"
oc wait --for=condition=available --timeout=300s deployment/postgresql
echo -e "${GREEN}✓ PostgreSQL is ready${NC}"
echo ""

# Deploy application
echo -e "${YELLOW}[7/9] Deploying Session Tracker application...${NC}"
oc apply -f /tmp/deployment-postgres-temp.yaml
oc apply -f openshift/service.yaml
oc apply -f openshift/route.yaml
echo -e "${GREEN}✓ Application deployment created${NC}"
echo ""

# Wait for application to be ready
echo -e "${YELLOW}Waiting for application to be ready...${NC}"
oc wait --for=condition=available --timeout=300s deployment/session-tracker
echo -e "${GREEN}✓ Application is ready${NC}"
echo ""

# Get the route URL
echo -e "${YELLOW}[8/9] Getting application URL...${NC}"
ROUTE_URL=$(oc get route session-tracker -o jsonpath='{.spec.host}')
echo -e "${GREEN}✓ Route created${NC}"
echo ""

# Display summary
echo -e "${YELLOW}[9/9] Deployment Summary${NC}"
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✓ Deployment completed successfully!${NC}"
echo ""
echo -e "${BLUE}Project:${NC} $PROJECT_NAME"
echo -e "${BLUE}Application URL:${NC} https://$ROUTE_URL"
echo ""
echo -e "${BLUE}PostgreSQL Database:${NC}"
echo "  Host: postgresql"
echo "  Database: sessions"
echo "  User: sessiontracker"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Open the URL in your browser:"
echo -e "   ${GREEN}https://$ROUTE_URL${NC}"
echo ""
echo "2. Register the first manager account:"
echo "   - Name: Your Name"
echo "   - Email: your-email@redhat.com"
echo "   - Role: Manager"
echo ""
echo "3. Share the URL with your team!"
echo ""
echo -e "${BLUE}Useful commands:${NC}"
echo "  View pods:        oc get pods"
echo "  View logs:        oc logs deployment/session-tracker"
echo "  Scale app:        oc scale deployment/session-tracker --replicas=3"
echo "  Delete all:       oc delete project $PROJECT_NAME"
echo ""
echo -e "${BLUE}========================================${NC}"

# Cleanup temp file
rm -f /tmp/deployment-postgres-temp.yaml
