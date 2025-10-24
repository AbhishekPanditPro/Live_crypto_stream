#!/bin/bash

# this command ensures that the script will exit immediately if any command fails.
set -e

# 
# function to handle cleanup on exit or press Ctrl+C
cleanup() {
    echo -e "\n Shutting down services..."
    # kill the backend server process if its PID was stored
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID
    fi
    exit
}

# trap the interrupt signal (Ctrl+C) and call the cleanup function
trap cleanup SIGINT


# setting up the project
echo "📦 Installing root dependencies..."
echo "Removing old node_modules..."
rm -rf node_modules .pnpm frontend/node_modules
pnpm install --recursive

echo "✨ Linting and generating code..."
pnpm buf lint
pnpm buf generate

# starting backend server
echo "🚀 Starting backend server in the background..."
cd backend

# run the server in the background (&) and store its Process ID (PID)
pnpm tsx server.ts &
BACKEND_PID=$!
cd .. 

# give the backend a moment to start up
sleep 2

# starting frontend server
echo "🎨 Starting frontend dev server (Press Ctrl+C to stop all services)..."
cd frontend
# this command runs in the foreground and will keep the script running
pnpm dev

# final cleanup
# this part runs if the frontend process exits on its own
cleanup