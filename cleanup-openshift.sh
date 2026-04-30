#!/bin/bash
#
# OpenShift Cleanup Script for Session Tracker
#
# This script will DELETE everything related to your deployment:
# - The entire OpenShift project/namespace
# - All pods, services, routes, deployments
# - PostgreSQL database and data
# - Persistent volumes
# - Secrets
#
# Prerequisites:
# - You must be logged in to OpenShift: oc login
#
# Usage:
#   ./cleanup-openshift.sh <project-name>
#
# Example:
#   ./cleanup-openshift.sh session-tracker-prod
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

echo -e "${RED}========================================${NC}"
echo -e "${RED}OpenShift Cleanup Script${NC}"
echo -e "${RED}========================================${NC}"
echo ""

# Check if oc is installed
if ! command -v oc &> /dev/null; then
    echo -e "${RED}Error: OpenShift CLI (oc) is not installed${NC}"
    exit 1
fi

# Check if logged in
echo -e "${YELLOW}[1/5] Checking OpenShift login...${NC}"
if ! oc whoami &> /dev/null; then
    echo -e "${RED}Error: Not logged in to OpenShift${NC}"
    echo "Please login first:"
    echo "  oc login --token=YOUR_TOKEN --server=https://api.your-cluster.com:6443"
    exit 1
fi

CURRENT_USER=$(oc whoami)
echo -e "${GREEN}✓ Logged in as: $CURRENT_USER${NC}"
echo ""

# Check if project exists
echo -e "${YELLOW}[2/5] Checking if project exists...${NC}"
if ! oc get project $PROJECT_NAME &> /dev/null; then
    echo -e "${YELLOW}⚠ Project '$PROJECT_NAME' does not exist${NC}"
    echo -e "${GREEN}Nothing to clean up!${NC}"
    exit 0
fi

echo -e "${GREEN}✓ Project '$PROJECT_NAME' found${NC}"
echo ""

# Show what will be deleted
echo -e "${YELLOW}[3/5] Listing resources to be deleted...${NC}"
echo ""
echo -e "${BLUE}Project:${NC} $PROJECT_NAME"
echo ""
echo -e "${BLUE}Resources that will be DELETED:${NC}"
echo ""

# Get resource counts
POD_COUNT=$(oc get pods -n $PROJECT_NAME --no-headers 2>/dev/null | wc -l || echo "0")
DEPLOYMENT_COUNT=$(oc get deployments -n $PROJECT_NAME --no-headers 2>/dev/null | wc -l || echo "0")
SERVICE_COUNT=$(oc get services -n $PROJECT_NAME --no-headers 2>/dev/null | wc -l || echo "0")
ROUTE_COUNT=$(oc get routes -n $PROJECT_NAME --no-headers 2>/dev/null | wc -l || echo "0")
PVC_COUNT=$(oc get pvc -n $PROJECT_NAME --no-headers 2>/dev/null | wc -l || echo "0")
SECRET_COUNT=$(oc get secrets -n $PROJECT_NAME --no-headers 2>/dev/null | wc -l || echo "0")

echo -e "  ${RED}•${NC} Pods: $POD_COUNT"
echo -e "  ${RED}•${NC} Deployments: $DEPLOYMENT_COUNT"
echo -e "  ${RED}•${NC} Services: $SERVICE_COUNT"
echo -e "  ${RED}•${NC} Routes: $ROUTE_COUNT"
echo -e "  ${RED}•${NC} Persistent Volume Claims: $PVC_COUNT"
echo -e "  ${RED}•${NC} Secrets: $SECRET_COUNT"
echo ""

# List specific resources
if [ "$POD_COUNT" -gt 0 ]; then
    echo -e "${BLUE}Pods:${NC}"
    oc get pods -n $PROJECT_NAME --no-headers 2>/dev/null | awk '{print "  - " $1}'
    echo ""
fi

if [ "$ROUTE_COUNT" -gt 0 ]; then
    echo -e "${BLUE}Routes (URLs):${NC}"
    oc get routes -n $PROJECT_NAME --no-headers 2>/dev/null | awk '{print "  - https://" $2}'
    echo ""
fi

if [ "$PVC_COUNT" -gt 0 ]; then
    echo -e "${BLUE}Persistent Volume Claims (Data Storage):${NC}"
    oc get pvc -n $PROJECT_NAME --no-headers 2>/dev/null | awk '{print "  - " $1 " (" $4 ")"}'
    echo ""
fi

# Warning
echo -e "${RED}⚠️  WARNING ⚠️${NC}"
echo -e "${RED}This will PERMANENTLY DELETE:${NC}"
echo -e "  ${RED}•${NC} All application data"
echo -e "  ${RED}•${NC} All database data (PostgreSQL)"
echo -e "  ${RED}•${NC} All user sessions and accounts"
echo -e "  ${RED}•${NC} All exported reports"
echo -e "  ${RED}•${NC} The entire project/namespace"
echo ""
echo -e "${YELLOW}This action CANNOT be undone!${NC}"
echo ""

# Confirmation prompt
echo -e "${YELLOW}[4/5] Confirmation required...${NC}"
read -p "Type the project name '$PROJECT_NAME' to confirm deletion: " CONFIRM

if [ "$CONFIRM" != "$PROJECT_NAME" ]; then
    echo -e "${GREEN}Cleanup cancelled. No changes made.${NC}"
    exit 0
fi

echo ""
read -p "Are you ABSOLUTELY sure? This will delete everything! (yes/no): " FINAL_CONFIRM

if [ "$FINAL_CONFIRM" != "yes" ]; then
    echo -e "${GREEN}Cleanup cancelled. No changes made.${NC}"
    exit 0
fi

echo ""
echo -e "${RED}[5/5] Deleting project and all resources...${NC}"
echo ""

# Delete the project
echo -e "${YELLOW}Deleting project: $PROJECT_NAME${NC}"
oc delete project $PROJECT_NAME

echo ""
echo -e "${YELLOW}Waiting for project to be fully deleted...${NC}"
echo -e "${BLUE}This may take 30-60 seconds...${NC}"

# Wait for project to be deleted
while oc get project $PROJECT_NAME &> /dev/null; do
    echo -n "."
    sleep 2
done

echo ""
echo ""
echo -e "${RED}========================================${NC}"
echo -e "${GREEN}✓ Cleanup Complete!${NC}"
echo -e "${RED}========================================${NC}"
echo ""
echo -e "${GREEN}Successfully deleted:${NC}"
echo -e "  ${GREEN}✓${NC} Project: $PROJECT_NAME"
echo -e "  ${GREEN}✓${NC} All pods and containers"
echo -e "  ${GREEN}✓${NC} All deployments and services"
echo -e "  ${GREEN}✓${NC} All routes and URLs"
echo -e "  ${GREEN}✓${NC} All persistent volumes and data"
echo -e "  ${GREEN}✓${NC} All secrets and configurations"
echo ""
echo -e "${BLUE}The application is now completely removed from OpenShift.${NC}"
echo ""
echo -e "${BLUE}To redeploy, run:${NC}"
echo "  ./deploy-to-openshift.sh $PROJECT_NAME"
echo ""
echo -e "${RED}========================================${NC}"
