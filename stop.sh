#!/bin/bash

echo "🛑 Stopping Portfolio Manager Application..."

docker-compose down

echo ""
echo "✅ Application stopped successfully!"
echo ""
echo "To start the application again, run: ./start.sh"