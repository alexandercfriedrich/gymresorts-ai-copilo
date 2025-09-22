#!/bin/bash

echo "🚀 STARTING GYMRESORTS LIVE SCRAPING SERVER..."
echo "=================================================="

# Kill any existing server processes
pkill -f "node server.js" 2>/dev/null || true

# Start the server
node server.js