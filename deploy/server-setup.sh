#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# MITRA AI — Ubuntu 24.04 LTS Server Bootstrap (Lightsail 1 GB RAM)
# Run as a sudo-enabled user (NOT root after SSH hardening).
# =============================================================================

echo "[1/7] Updating system packages & enabling unattended security updates..."
sudo apt-get update -y
sudo apt-get upgrade -y
sudo apt-get install -y curl git nginx sqlite3 ufw certbot python3-certbot-nginx unattended-upgrades

echo "[2/7] Creating 2 GB swap file for 1 GB RAM stability..."
if [ ! -f /swapfile ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  sudo sysctl vm.swappiness=20
  echo 'vm.swappiness=20' | sudo tee -a /etc/sysctl.conf
fi

echo "[3/7] Installing Node.js 22 LTS & PM2..."
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

echo "[4/7] Creating private directories for app, SQLite DB, backups, and logs..."
sudo mkdir -p /var/www/mitra-ai /var/lib/mitra-ai /var/backups/mitra-ai /var/log/mitra-ai
sudo chown -R "${USER}:${USER}" /var/www/mitra-ai /var/lib/mitra-ai /var/backups/mitra-ai /var/log/mitra-ai
chmod 700 /var/lib/mitra-ai /var/backups/mitra-ai

echo "[5/7] Configuring UFW firewall (SSH, HTTP, HTTPS only)..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

echo "[6/7] Installing daily SQLite backup cron (03:00 UTC)..."
( (crontab -l 2>/dev/null || true) | grep -v 'backup-sqlite.sh'; echo "0 3 * * * /var/www/mitra-ai/deploy/backup-sqlite.sh >> /var/log/mitra-ai/backup.log 2>&1" ) | crontab -

echo "[7/7] Server bootstrap complete. Next: configure Nginx, .env, PM2 startup, and SSH hardening."
