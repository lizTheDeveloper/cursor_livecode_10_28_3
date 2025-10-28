#!/bin/bash

# Punk Events Platform Setup Script
# This script sets up both backend and frontend for development

set -e  # Exit on any error

echo "🎸 Setting up Punk Events Platform..."

# Check if Python 3.11+ is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed."
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed."
    exit 1
fi

# Check if PostgreSQL is available
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is required but not installed."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Backend setup
echo "🔧 Setting up backend..."
cd backend

# Create virtual environment
if [ ! -d "env" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv env
fi

# Activate virtual environment
source env/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp env.example .env
    echo "⚠️  Please edit backend/.env with your database URL and secret key"
fi

# Frontend setup
echo "🔧 Setting up frontend..."
cd ../frontend

# Install dependencies
echo "Installing Node.js dependencies..."
npm install

# Create .env.local file if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo "Creating .env.local file..."
    echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
fi

cd ..

echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Set up PostgreSQL database:"
echo "   createdb punk_events"
echo ""
echo "2. Edit backend/.env with your database URL and secret key"
echo ""
echo "3. Initialize the database:"
echo "   cd backend && source env/bin/activate && python init_db.py"
echo ""
echo "4. Start the backend:"
echo "   cd backend && source env/bin/activate && python run.py"
echo ""
echo "5. Start the frontend (in a new terminal):"
echo "   cd frontend && npm run dev"
echo ""
echo "Then visit http://localhost:3000 to see the app!"
