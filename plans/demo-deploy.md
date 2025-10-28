# Demo Deployment Plan - Google Cloud

## Overview
Quick deployment to Google Cloud for early user testing. This is a minimal setup to get a shareable URL as soon as possible.

## Target Architecture
- **Compute Engine**: Small VM (e2-micro or e2-small)
- **Database**: Cloud SQL PostgreSQL (smallest instance)
- **Storage**: Local filesystem for images (temporary)
- **Domain**: Temporary external IP or custom domain

## Prerequisites
- [ ] Google Cloud account with billing enabled
- [ ] `gcloud` CLI installed and authenticated
- [ ] Domain name (optional, can use external IP initially)

## Deployment Steps

### Phase 1: Google Cloud Setup
- [ ] Create new GCP project or use existing
- [ ] Enable required APIs (Compute Engine, Cloud SQL, Cloud Build)
- [ ] Set up service account with necessary permissions
- [ ] Configure billing and quotas

### Phase 2: Database Setup
- [ ] Create Cloud SQL PostgreSQL instance (db-f1-micro)
- [ ] Configure database connection settings
- [ ] Run database migrations
- [ ] Set up database backup (basic)

### Phase 3: VM Configuration
- [ ] Create Compute Engine instance (e2-micro, Ubuntu 22.04)
- [ ] Configure firewall rules (ports 80, 443, 8000)
- [ ] Install Docker and Docker Compose
- [ ] Set up SSL certificate (Let's Encrypt)

### Phase 4: Application Deployment
- [ ] Create Docker containers for backend and frontend
- [ ] Set up reverse proxy (nginx)
- [ ] Configure environment variables
- [ ] Deploy application containers
- [ ] Set up process management (systemd)

### Phase 5: Monitoring & Maintenance
- [ ] Set up basic logging
- [ ] Configure health checks
- [ ] Set up automated backups
- [ ] Create deployment scripts

## Cost Estimation
- **VM (e2-micro)**: ~$5-10/month
- **Cloud SQL (db-f1-micro)**: ~$7-15/month
- **Storage**: ~$1-2/month
- **Total**: ~$15-30/month

## Security Considerations
- [ ] Configure firewall rules (minimal open ports)
- [ ] Set up SSL/TLS encryption
- [ ] Use environment variables for secrets
- [ ] Regular security updates
- [ ] Database access restrictions

## Success Criteria
- [ ] Application accessible via public URL
- [ ] Database connectivity working
- [ ] User registration/login functional
- [ ] Event creation/viewing working
- [ ] Basic monitoring in place

## Rollback Plan
- [ ] Keep local development environment running
- [ ] Document all configuration changes
- [ ] Maintain database backups
- [ ] Have quick deployment scripts ready

## Timeline
- **Setup & Configuration**: 2-3 hours
- **Deployment**: 1-2 hours
- **Testing & Validation**: 1 hour
- **Total**: 4-6 hours

## Notes
- This is a temporary demo deployment
- Not optimized for production scale
- Will need proper production deployment later
- Focus on getting URL quickly, not perfect setup
