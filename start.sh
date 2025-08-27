#!/bin/bash

echo "🚀 Starting Portfolio Manager Application..."
echo "Building and starting Docker containers..."

docker-compose up --build -d

echo ""
echo "✅ Application started successfully!"
echo ""
echo "📊 Access the application:"
echo "   Frontend:    http://localhost:3000"
echo "   Backend API: http://localhost:8001/docs"
echo "   Health Check: http://localhost:8001/api/v1/health"
echo ""
echo "To stop the application, run: ./stop.sh"
echo "To view logs, run: docker-compose logs -f"