#!/bin/bash

echo "🚀 Starting Feedwell local development..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start only the database
echo "🐘 Starting PostgreSQL database..."
docker-compose up -d postgres

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Check if backend dependencies are installed
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend
    npm install
    cd ..
fi

# Check if frontend dependencies are installed
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

# Run database migrations and seeds
echo "🌱 Running database migrations and seeds..."
cd backend
npm run build
npm run seed
cd ..

echo "✅ Local development setup complete!"
echo ""
echo "To start the application:"
echo "1. Backend: cd backend && npm run start:dev"
echo "2. Frontend: cd frontend && npm start"
echo ""
echo "Database is running on: localhost:5432"
echo "Backend will run on: http://localhost:3001"
echo "Frontend will run on: http://localhost:3000"
echo ""
echo "Demo credentials:"
echo "- Email: demo@feedwell.com"
echo "- Password: demo123"
