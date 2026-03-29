#!/bin/bash

# PatrolAI - Multi-process Starter Script
# This script starts the AI Service, Backend, and Frontend.

echo "🚨 Starting PatrolAI System..."

# Function to kill all backgrounds on exit
cleanup() {
    echo "🛑 Stopping all services..."
    kill $(jobs -p)
    exit
}
trap cleanup SIGINT

# 1. Start AI Service
echo "🐍 Starting AI Prediction Engine (Python)..."
cd ai-service
python3 app.py &
cd ..

# 2. Start Backend
echo "👮 Starting Command Center Backend (Node.js)..."
cd backend
npm start &
cd ..

# 3. Start Frontend
echo "💻 Starting Frontend Dashboard (React)..."
cd frontend
npm run dev

# Wait for all processes
wait
