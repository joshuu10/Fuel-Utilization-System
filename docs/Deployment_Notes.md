# Fuel Utilization System - Deployment Notes

## Prerequisites

- PHP 8.2+
- Composer
- MySQL 8.0+
- Node.js 18+ (for frontend)
- Supervisor or systemd (for queue workers)

---

## Backend Deployment

### 1. Environment Setup

```bash
cd backend
cp .env.example .env
php artisan key:generate
```

### 2. Environment Configuration

Edit `.env` file:

```env
APP_NAME="Fuel Utilization System"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fuel_utilization
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password

# Sanctum
SANCTUM_STATEFUL_DOMAINS=your-domain.com
SESSION_DOMAIN=.your-domain.com

# Queue
QUEUE_CONNECTION=database

# Cache
CACHE_DRIVER=redis  # or database
SESSION_DRIVER=redis  # or database

# Mail
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@your-domain.com
MAIL_FROM_NAME="${APP_NAME}"

# Twilio (optional)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_FROM=+1234567890

# WhatsApp (optional - configure if using WhatsApp Business API)
WHATSAPP_API_URL=
WHATSAPP_API_TOKEN=
```

### 3. Install Dependencies

```bash
composer install --optimize-autoloader --no-dev
```

### 4. Database Setup

```bash
# Create database
mysql -u root -p
CREATE DATABASE fuel_utilization CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Run migrations
php artisan migrate --force

# Seed database (optional - for initial data)
php artisan db:seed --force
```

### 5. Optimize Application

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### 6. Set Permissions

```bash
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

### 7. Queue Worker Setup

#### Using Supervisor

Create `/etc/supervisor/conf.d/fuel-queue-worker.conf`:

```ini
[program:fuel-queue-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /path/to/backend/artisan queue:work database --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/path/to/backend/storage/logs/queue-worker.log
stopwaitsecs=3600
```

Start supervisor:

```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start fuel-queue-worker:*
```

#### Using systemd

Create `/etc/systemd/system/fuel-queue-worker.service`:

```ini
[Unit]
Description=Fuel Utilization Queue Worker
After=network.target

[Service]
User=www-data
Group=www-data
Restart=always
ExecStart=/usr/bin/php /path/to/backend/artisan queue:work database --sleep=3 --tries=3

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl enable fuel-queue-worker
sudo systemctl start fuel-queue-worker
```

### 8. Web Server Configuration

#### Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/backend/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

#### Apache

Ensure `.htaccess` exists in `public/` directory:

```apache
<IfModule mod_rewrite.c>
    <IfModule mod_negotiation.c>
        Options -MultiViews -Indexes
    </IfModule>

    RewriteEngine On

    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>
```

### 9. SSL Certificate

Use Let's Encrypt:

```bash
sudo certbot --nginx -d your-domain.com
```

---

## Frontend Deployment

### 1. Build for Production

```bash
cd frontend
npm install
npm run build
```

### 2. Environment Configuration

Create `.env.production`:

```env
VITE_API_URL=https://api.your-domain.com
```

### 3. Serve Static Files

#### Option 1: Nginx (Recommended)

```nginx
server {
    listen 80;
    server_name app.your-domain.com;
    root /path/to/frontend/dist;

    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass https://api.your-domain.com;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Option 2: Serve from Backend

Copy `dist/` contents to `backend/public/` and configure Laravel to serve static files.

---

## Database Backups

### Automated Backup Script

Create `/usr/local/bin/backup-fuel-db.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/backups/fuel-utilization"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="fuel_utilization"
DB_USER="your_db_user"
DB_PASS="your_db_password"

mkdir -p $BACKUP_DIR

mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/fuel_${DATE}.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -name "fuel_*.sql.gz" -mtime +30 -delete
```

Make executable:

```bash
chmod +x /usr/local/bin/backup-fuel-db.sh
```

### Cron Job

```bash
# Daily backup at 2 AM
0 2 * * * /usr/local/bin/backup-fuel-db.sh
```

---

## Monitoring

### Health Check

Monitor health endpoint:

```bash
curl https://api.your-domain.com/api/health
```

### Log Monitoring

- Laravel logs: `storage/logs/laravel.log`
- Queue logs: `storage/logs/queue-worker.log`
- Nginx/Apache access/error logs

### Application Monitoring

Consider:
- Laravel Telescope (development)
- Sentry (error tracking)
- New Relic / Datadog (APM)

---

## Security Checklist

- [ ] Set `APP_DEBUG=false` in production
- [ ] Use strong database passwords
- [ ] Enable SSL/TLS
- [ ] Configure CORS properly
- [ ] Set secure session cookies
- [ ] Enable rate limiting
- [ ] Regular security updates
- [ ] Firewall configuration
- [ ] Database access restrictions
- [ ] Regular backups

---

## Performance Optimization

### Cache Configuration

```bash
# Use Redis for cache and sessions
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis
```

### Database Optimization

- Add indexes on frequently queried columns
- Regular `OPTIMIZE TABLE` on large tables
- Monitor slow query log

### Application Optimization

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache
```

---

## Troubleshooting

### Queue Jobs Not Processing

1. Check queue worker status:
   ```bash
   sudo supervisorctl status
   # or
   sudo systemctl status fuel-queue-worker
   ```

2. Check queue table:
   ```bash
   php artisan queue:failed
   ```

3. Restart queue worker:
   ```bash
   sudo supervisorctl restart fuel-queue-worker:*
   ```

### Database Connection Issues

1. Verify credentials in `.env`
2. Check database server is running
3. Verify network connectivity
4. Check firewall rules

### Permission Issues

```bash
sudo chown -R www-data:www-data storage bootstrap/cache
sudo chmod -R 775 storage bootstrap/cache
```

### Clear All Caches

```bash
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

---

## Updates and Maintenance

### Updating Application

```bash
cd backend
git pull
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
sudo supervisorctl restart fuel-queue-worker:*
```

### Database Migrations

Always backup before migrations:

```bash
mysqldump -u user -p fuel_utilization > backup.sql
php artisan migrate --force
```

---

## Support Contacts

- **Technical Issues:** [Your Support Email]
- **Database Issues:** [DBA Contact]
- **Infrastructure:** [DevOps Contact]

---

## Post-Deployment Checklist

- [ ] Health endpoint responding
- [ ] Database migrations completed
- [ ] Queue worker running
- [ ] SSL certificate installed
- [ ] Backups configured
- [ ] Monitoring set up
- [ ] User accounts created
- [ ] Initial data seeded
- [ ] Documentation updated
- [ ] Team trained
