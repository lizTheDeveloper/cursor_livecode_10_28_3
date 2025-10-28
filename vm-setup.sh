#!/bin/bash

# VM Setup Script - Run this on the Google Cloud instance
# This script installs dependencies and sets up the application

set -e

echo "🔧 Setting up VM for punk events demo..."

# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo apt-get install -y git

# Install Nginx (for reverse proxy)
sudo apt-get install -y nginx

# Create application directory
mkdir -p /home/$USER/punk-events
cd /home/$USER/punk-events

echo "✅ VM setup complete!"
echo ""
echo "Next steps:"
echo "1. Upload your application code to this VM"
echo "2. Run: docker-compose -f docker-compose.demo.yml up -d"
echo "3. Configure your domain/DNS to point to this server"
echo ""
echo "Current IP: $(curl -s ifconfig.me)"
