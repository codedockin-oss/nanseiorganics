#!/bin/bash
# ─────────────────────────────────────────────────────────────
#  Nansei Organics — Lightsail deploy script
#  Run once on a fresh Ubuntu 22.04 Lightsail instance:
#    chmod +x deploy.sh && sudo ./deploy.sh
# ─────────────────────────────────────────────────────────────
set -e

REPO="https://github.com/codedockin-oss/nanseiorganics.git"
APP_DIR="/var/www/nansei"
NGINX_CONF="/etc/nginx/sites-available/nansei"

echo "──────────────────────────────────────"
echo " Nansei Organics — Lightsail Setup"
echo "──────────────────────────────────────"

# 1. System update
echo "[1/8] Updating system..."
apt-get update -y && apt-get upgrade -y

# 2. Install Node.js 18
echo "[2/8] Installing Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# 3. Install Nginx, Git, Certbot
echo "[3/8] Installing Nginx, Git, Certbot..."
apt-get install -y nginx git certbot python3-certbot-nginx

# 4. Install PM2 globally
echo "[4/8] Installing PM2..."
npm install -g pm2

# 5. Clone / pull repo
echo "[5/8] Deploying code..."
if [ -d "$APP_DIR/.git" ]; then
  cd "$APP_DIR" && git pull origin main
else
  git clone "$REPO" "$APP_DIR"
fi

# 6. Install backend dependencies
echo "[6/8] Installing backend dependencies..."
cd "$APP_DIR/backend"
npm install --production
mkdir -p logs

# Check .env exists
if [ ! -f ".env" ]; then
  echo ""
  echo "⚠️  No .env file found!"
  echo "    Copy .env.example to .env and fill in your values:"
  echo "    cp $APP_DIR/backend/.env.example $APP_DIR/backend/.env"
  echo "    nano $APP_DIR/backend/.env"
  echo ""
fi

# 7. Nginx config
echo "[7/8] Configuring Nginx..."
cp "$APP_DIR/nginx.conf" "$NGINX_CONF"
ln -sf "$NGINX_CONF" /etc/nginx/sites-enabled/nansei
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl restart nginx

# 8. Start backend with PM2
echo "[8/8] Starting backend with PM2..."
cd "$APP_DIR/backend"
pm2 delete nansei-backend 2>/dev/null || true
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup systemd -u root --hp /root | tail -1 | bash

echo ""
echo "✅ Deploy complete!"
echo ""
echo "Next steps:"
echo "  1. Fill in .env:  nano $APP_DIR/backend/.env"
echo "  2. Restart app:   pm2 restart nansei-backend"
echo "  3. Get SSL cert:  certbot --nginx -d nanseiorg.in -d www.nanseiorg.in"
echo "  4. Check logs:    pm2 logs nansei-backend"
echo ""
