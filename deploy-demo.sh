#!/bin/bash

# Demo Deployment Script for Google Cloud
# This script sets up a minimal deployment for early user testing

set -e  # Exit on any error

# Configuration
PROJECT_ID="multiverseschool"
INSTANCE_NAME="punk-events-demo"
ZONE="us-central1-a"
MACHINE_TYPE="e2-micro"
DB_INSTANCE_NAME="punk-events-db"

echo "🚀 Starting demo deployment to Google Cloud..."

# Check if gcloud is installed and authenticated
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI not found. Please install it first:"
    echo "   https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Set the project
echo "📋 Setting project to $PROJECT_ID..."
gcloud config set project $PROJECT_ID

# Enable required APIs
echo "🔧 Enabling required APIs..."
gcloud services enable compute.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable cloudbuild.googleapis.com

# Create Cloud SQL instance
echo "🗄️ Creating Cloud SQL PostgreSQL instance..."
gcloud sql instances create $DB_INSTANCE_NAME \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=us-central1 \
    --root-password=temp-password-123 \
    --storage-type=SSD \
    --storage-size=10GB \
    --backup-start-time=03:00 \
    --enable-bin-log

# Create database
echo "📊 Creating database..."
gcloud sql databases create punk_events --instance=$DB_INSTANCE_NAME

# Create Compute Engine instance
echo "💻 Creating Compute Engine instance..."
gcloud compute instances create $INSTANCE_NAME \
    --zone=$ZONE \
    --machine-type=$MACHINE_TYPE \
    --image-family=ubuntu-2204-lts \
    --image-project=ubuntu-os-cloud \
    --boot-disk-size=20GB \
    --boot-disk-type=pd-standard \
    --tags=http-server,https-server

# Get the external IP
EXTERNAL_IP=$(gcloud compute instances describe $INSTANCE_NAME --zone=$ZONE --format='get(networkInterfaces[0].accessConfigs[0].natIP)')
echo "🌐 Instance created with external IP: $EXTERNAL_IP"

# Create firewall rules
echo "🔥 Configuring firewall rules..."
gcloud compute firewall-rules create allow-http-https \
    --allow tcp:80,tcp:443,tcp:8000 \
    --source-ranges 0.0.0.0/0 \
    --target-tags http-server,https-server

# Get database connection details
DB_IP=$(gcloud sql instances describe $DB_INSTANCE_NAME --format='get(ipAddresses[0].ipAddress)')
echo "🗄️ Database IP: $DB_IP"

echo ""
echo "✅ Basic infrastructure created!"
echo ""
echo "Next steps:"
echo "1. SSH into the instance: gcloud compute ssh $INSTANCE_NAME --zone=$ZONE"
echo "2. Install Docker and dependencies"
echo "3. Deploy the application"
echo "4. Configure domain/DNS if needed"
echo ""
echo "Instance IP: $EXTERNAL_IP"
echo "Database IP: $DB_IP"
echo ""
echo "To connect to the database:"
echo "gcloud sql connect $DB_INSTANCE_NAME --user=postgres --database=punk_events"
