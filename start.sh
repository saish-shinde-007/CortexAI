#!/bin/bash

echo "🚀 Starting CortexAI - Advanced AI Automation Platform"
echo "=================================================="

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start the development server
echo "🌐 Starting development server on port 3001..."
echo "📱 Open your browser and navigate to: http://localhost:3001"
echo ""

# Start the server
PORT=3001 npm start
