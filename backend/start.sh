#!/bin/bash

# NicheThreads Backend Server Startup Script

echo "=============================================="
echo " Starting NicheThreads Express API Backend... "
echo "=============================================="

# Extract PORT from .env or default to 3000
PORT=$(grep -E "^PORT=" .env | cut -d'=' -f2)
if [ -z "$PORT" ]; then
  PORT=3000
fi

# Trim carriage returns or spaces if any
PORT=$(echo "$PORT" | tr -d '\r' | tr -d ' ')

# Stop any running process on the target port
echo "Checking for any processes running on port $PORT..."
PID=$(lsof -t -i:$PORT)
if [ -n "$PID" ]; then
  echo "Stopping existing process on port $PORT (PID: $PID)..."
  kill -9 $PID
  sleep 1
fi

# Run backend in background
echo "Launching Express Server in background on port $PORT..."
nohup npm start > /tmp/nichethreads-backend.log 2>&1 &

sleep 2

# Verify start
PID=$(lsof -t -i:$PORT)
if [ -n "$PID" ]; then
  echo "----------------------------------------------"
  echo " Success: NicheThreads Backend is running! "
  echo " Port: $PORT "
  echo " PID: $PID "
  echo " Logs: /tmp/nichethreads-backend.log "
  echo "=============================================="
else
  echo "----------------------------------------------"
  echo " Error: Server failed to start on port $PORT. "
  echo " Check logs at /tmp/nichethreads-backend.log "
  echo "=============================================="
fi
