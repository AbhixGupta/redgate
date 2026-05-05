#!/bin/bash

# RedGate Session Tracker - Deployment Helper Script
# Usage: ./scripts/deploy.sh [docker|k8s|update|backup|rollback]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if .env exists
check_env() {
    if [ ! -f "$PROJECT_ROOT/.env" ]; then
        log_error ".env file not found!"
        log_info "Creating from .env.example..."
        cp "$PROJECT_ROOT/.env.example" "$PROJECT_ROOT/.env"
        log_warn "Please edit .env with your production values before deploying!"
        exit 1
    fi
}

# Docker deployment
deploy_docker() {
    log_info "Starting Docker deployment..."
    check_env

    cd "$PROJECT_ROOT"

    log_info "Building images..."
    docker-compose build

    log_info "Starting services..."
    docker-compose up -d

    log_info "Waiting for services to be healthy..."
    sleep 10

    log_info "Checking service health..."
    docker-compose ps

    log_info "Testing API health endpoint..."
    curl -f http://localhost:3001/health || log_warn "API health check failed"

    log_info "Docker deployment complete!"
    log_info "Frontend: http://localhost:3000"
    log_info "API: http://localhost:3001"
}

# Kubernetes deployment
deploy_k8s() {
    log_info "Starting Kubernetes deployment..."

    if ! command -v kubectl &> /dev/null; then
        log_error "kubectl not found! Please install kubectl first."
        exit 1
    fi

    log_info "Creating namespace..."
    kubectl create namespace redgate --dry-run=client -o yaml | kubectl apply -f -

    log_warn "IMPORTANT: Update secrets in k8s/deployment.yaml before applying!"
    read -p "Have you updated the secrets? (yes/no): " answer

    if [ "$answer" != "yes" ]; then
        log_error "Deployment cancelled. Please update secrets first."
        exit 1
    fi

    log_info "Applying Kubernetes manifests..."
    kubectl apply -f "$PROJECT_ROOT/k8s/deployment.yaml"

    log_info "Waiting for deployments to be ready..."
    kubectl wait --for=condition=available --timeout=300s \
        deployment/postgres deployment/redgate-api deployment/redgate-web -n redgate

    log_info "Getting service information..."
    kubectl get services -n redgate

    log_info "Kubernetes deployment complete!"
}

# Update application
update_app() {
    log_info "Updating application..."

    cd "$PROJECT_ROOT"

    log_info "Pulling latest changes..."
    git pull origin main

    log_info "Rebuilding Docker images..."
    docker-compose build

    log_info "Restarting services (zero-downtime)..."
    docker-compose up -d

    log_info "Update complete!"
}

# Backup database
backup_db() {
    log_info "Creating database backup..."

    BACKUP_DIR="$PROJECT_ROOT/backups"
    mkdir -p "$BACKUP_DIR"

    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    BACKUP_FILE="$BACKUP_DIR/redgate_backup_$TIMESTAMP.sql"

    log_info "Backing up to: $BACKUP_FILE"
    docker exec redgate-db pg_dump -U postgres redgate_sessions > "$BACKUP_FILE"

    log_info "Compressing backup..."
    gzip "$BACKUP_FILE"

    log_info "Backup complete: $BACKUP_FILE.gz"

    # Clean old backups (keep last 30 days)
    log_info "Cleaning old backups (>30 days)..."
    find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete
}

# Rollback to previous version
rollback() {
    log_warn "Rolling back to previous version..."

    read -p "Enter Docker image tag to rollback to (e.g., v1.0.0): " tag

    if [ -z "$tag" ]; then
        log_error "Tag cannot be empty!"
        exit 1
    fi

    log_info "Stopping current services..."
    docker-compose down

    log_info "Starting services with tag: $tag..."
    docker-compose up -d

    log_info "Rollback complete!"
}

# Show usage
usage() {
    echo "RedGate Session Tracker - Deployment Helper"
    echo ""
    echo "Usage: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  docker     - Deploy with Docker Compose"
    echo "  k8s        - Deploy to Kubernetes"
    echo "  update     - Update application to latest version"
    echo "  backup     - Backup database"
    echo "  rollback   - Rollback to previous version"
    echo "  help       - Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 docker      # Deploy with Docker"
    echo "  $0 backup      # Create database backup"
    echo "  $0 update      # Pull latest changes and restart"
}

# Main script
case "$1" in
    docker)
        deploy_docker
        ;;
    k8s)
        deploy_k8s
        ;;
    update)
        update_app
        ;;
    backup)
        backup_db
        ;;
    rollback)
        rollback
        ;;
    help|--help|-h)
        usage
        ;;
    *)
        log_error "Invalid command: $1"
        usage
        exit 1
        ;;
esac
