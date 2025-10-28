#!/bin/bash

# Simple deployment script - no Docker, no Cloud SQL
# This installs everything directly on the VM

set -e

echo "🚀 Deploying punk events app to VM..."

# Get the VM IP
VM_IP="104.198.78.49"

echo "📋 VM IP: $VM_IP"

# Create deployment package
echo "📦 Creating deployment package..."
tar -czf punk-events-deploy.tar.gz \
    --exclude=node_modules \
    --exclude=backend/env \
    --exclude=.git \
    --exclude=*.pyc \
    --exclude=__pycache__ \
    backend/ frontend/ plans/ *.md

echo "📤 Uploading to VM..."
gcloud compute scp punk-events-deploy.tar.gz punk-events-demo:~/ --zone=us-central1-a

echo "🔧 Setting up VM..."
gcloud compute ssh punk-events-demo --zone=us-central1-a --command="
    # Update system
    sudo apt-get update && sudo apt-get upgrade -y
    
    # Install Python 3.11 and pip
    sudo apt-get install -y python3.11 python3.11-venv python3.11-dev python3-pip
    
    # Install PostgreSQL
    sudo apt-get install -y postgresql postgresql-contrib
    
    # Install Node.js 18
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
    
    # Install nginx
    sudo apt-get install -y nginx
    
    # Install git
    sudo apt-get install -y git
    
    # Extract application
    cd ~
    tar -xzf punk-events-deploy.tar.gz
    rm punk-events-deploy.tar.gz
    
    # Set up PostgreSQL
    sudo -u postgres psql -c \"CREATE DATABASE punk_events;\"
    sudo -u postgres psql -c \"CREATE USER punk_user WITH PASSWORD 'punk_password';\"
    sudo -u postgres psql -c \"GRANT ALL PRIVILEGES ON DATABASE punk_events TO punk_user;\"
    
    # Set up backend
    cd backend
    python3.11 -m venv env
    source env/bin/activate
    pip install -r requirements.txt
    
    # Set up frontend
    cd ../frontend
    npm install
    npm run build
    
    echo '✅ VM setup complete!'
"

echo "🌐 Your app should be accessible at: http://$VM_IP"
echo ""
echo "Next steps:"
echo "1. SSH into the VM: gcloud compute ssh punk-events-demo --zone=us-central1-a"
echo "2. Start the backend: cd backend && source env/bin/activate && python main.py"
echo "3. Start the frontend: cd frontend && npm start"
echo "4. Configure nginx to proxy requests"
