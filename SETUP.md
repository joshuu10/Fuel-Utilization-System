# Setup Instructions

## Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+

## Backend Setup

1. Navigate to backend:
```bash
cd backend
```

2. Install dependencies:
```bash
composer install
```

3. Create `.env` file (copy from `.env.example` if it exists, or create manually):
```bash
cp .env.example .env
# Or create .env manually with the following content:
```

4. Configure `.env`:
```env
APP_NAME="Fuel Utilization System"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fuel_utilization
DB_USERNAME=root
DB_PASSWORD=

QUEUE_CONNECTION=database
SESSION_DRIVER=database
```

5. Generate application key:
```bash
php artisan key:generate
```

6. Create database:
```sql
CREATE DATABASE fuel_utilization;
```

7. Run migrations and seeders:
```bash
php artisan migrate --seed
```

8. Start server:
```bash
php artisan serve
```

9. Start queue worker (in a separate terminal):
```bash
php artisan queue:work
```

## Frontend Setup

1. Navigate to frontend:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env`:
```env
VITE_API_URL=http://localhost:8000
```

5. Start development server:
```bash
npm run dev
```

## Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000

## Default Login Credentials

- **Admin**: phone: `1234567890`, password: `password`
- **Distribution**: phone: `1234567891`, password: `password`
- **Logistics**: phone: `1234567892`, password: `password`
- **Records**: phone: `1234567893`, password: `password`
- **Driver**: phone: `1234567894`, password: `password`

## Testing the System

1. Login as **Distribution** user
2. Go to "Assign Trip" and create a trip assignment
3. Login as **Logistics** user
4. View pending trips and create a fuel order
5. Login as **Records** user
6. Record the fuel purchase
7. Login as **Driver** user
8. View current trip and submit status updates

## Troubleshooting

### Backend Issues

- If migrations fail, ensure database exists and credentials are correct
- If queue jobs don't run, ensure queue worker is running
- Check Laravel logs: `storage/logs/laravel.log`

### Frontend Issues

- Clear browser cache
- Check browser console for errors
- Ensure backend is running and accessible
- Verify API URL in `.env` matches backend URL

### Database Issues

- Ensure MySQL is running
- Check database credentials in `.env`
- Verify database exists

## Production Deployment

1. Set `APP_ENV=production` and `APP_DEBUG=false` in backend `.env`
2. Run `php artisan config:cache` and `php artisan route:cache`
3. Build frontend: `npm run build`
4. Serve frontend build files via web server (nginx/apache)
5. Configure proper queue worker (supervisor/systemd)
6. Set up SSL certificates
7. Configure proper database backups

