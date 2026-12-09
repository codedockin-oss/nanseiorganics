#!/bin/bash
# Run on the server to pull latest code and restart:
#   chmod +x update.sh && ./update.sh
set -e

APP_DIR="/var/www/nansei"

echo "Pulling latest code..."
cd "$APP_DIR" && git pull origin main

echo "Installing dependencies..."
cd "$APP_DIR/backend" && npm install --production

echo "Reloading backend (zero-downtime)..."
pm2 reload nansei-backend

echo "✅ Update complete!"
pm2 status
