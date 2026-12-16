#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${1:-_}"
API_PORT="${2:-8081}"
SITE_DIR="/var/www/softtrack"
NGINX_SITE="softtrack"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [ "$(id -u)" -ne 0 ]; then
  echo "Запусти от root: sudo bash deploy.sh [домен] [порт_бэкенда]"
  exit 1
fi

if ! command -v nginx >/dev/null 2>&1; then
  apt-get update
  apt-get install -y nginx
fi

mkdir -p "$SITE_DIR"
find "$SITE_DIR" -mindepth 1 -delete

tar -C "$SCRIPT_DIR" \
  --exclude='./deploy.sh' \
  --exclude='./README.txt' \
  --exclude='./*.zip' \
  -cf - . | tar -C "$SITE_DIR" -xf -

chown -R www-data:www-data "$SITE_DIR"
chmod -R 755 "$SITE_DIR"

cat > "/etc/nginx/sites-available/$NGINX_SITE" <<EOF
server {
    listen 80;
    server_name $DOMAIN;

    root $SITE_DIR;
    index index.html;

    location = /metrics {
        if (\$http_accept ~* "text/html") {
            rewrite ^ /index.html last;
        }

        proxy_pass http://127.0.0.1:$API_PORT;
    }

    location ~ ^/(session|groups|users|records|behavior-sets|statistics)(/|\$) {
        proxy_pass http://127.0.0.1:$API_PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF

ln -sf "/etc/nginx/sites-available/$NGINX_SITE" "/etc/nginx/sites-enabled/$NGINX_SITE"
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable nginx
systemctl reload nginx || systemctl restart nginx

if (echo > "/dev/tcp/127.0.0.1/$API_PORT") >/dev/null 2>&1; then
  echo "Бэкенд на 127.0.0.1:$API_PORT отвечает."
else
  echo "ВНИМАНИЕ: бэкенд на 127.0.0.1:$API_PORT не отвечает — API работать не будет."
fi

echo "Готово. Открой: http://$(hostname -I | awk '{print $1}')/"
