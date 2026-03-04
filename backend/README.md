# Fuel Utilization System - Backend API

Laravel 11 REST API for Fuel Utilization, Route Assignment, Fuel Planning & Tracking System.

## Setup

1. Install dependencies:
```bash
composer install
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Generate application key:
```bash
php artisan key:generate
```

4. Configure database in `.env`:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fuel_utilization
DB_USERNAME=root
DB_PASSWORD=
```

5. Run migrations and seeders:
```bash
php artisan migrate --seed
```

6. Start the server:
```bash
php artisan serve
```

The API will be available at `http://localhost:8000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with phone and password
- `POST /api/auth/logout` - Logout (requires auth)
- `GET /api/auth/me` - Get current user (requires auth)

### Admin Endpoints (requires ADMIN role)
- `GET /api/admin/trucks` - List trucks
- `POST /api/admin/trucks` - Create truck
- `GET /api/admin/trucks/{id}` - Get truck
- `PUT /api/admin/trucks/{id}` - Update truck
- `DELETE /api/admin/trucks/{id}` - Delete truck

- `GET /api/admin/drivers` - List drivers
- `POST /api/admin/drivers` - Create driver
- `GET /api/admin/drivers/{id}` - Get driver
- `PUT /api/admin/drivers/{id}` - Update driver
- `DELETE /api/admin/drivers/{id}` - Delete driver

- `GET /api/admin/routes` - List routes
- `POST /api/admin/routes` - Create route
- `GET /api/admin/routes/{id}` - Get route
- `PUT /api/admin/routes/{id}` - Update route
- `DELETE /api/admin/routes/{id}` - Delete route

- `GET /api/admin/fuel-points` - List fuel points
- `POST /api/admin/fuel-points` - Create fuel point
- `GET /api/admin/fuel-points/{id}` - Get fuel point
- `PUT /api/admin/fuel-points/{id}` - Update fuel point
- `DELETE /api/admin/fuel-points/{id}` - Delete fuel point
- `GET /api/admin/fuel-points/nearest?lat={lat}&lng={lng}` - Find nearest fuel points

- `GET /api/admin/users` - List users
- `POST /api/admin/users` - Create user
- `GET /api/admin/users/{id}` - Get user
- `PUT /api/admin/users/{id}` - Update user
- `DELETE /api/admin/users/{id}` - Delete user

- `GET /api/admin/fuel-rates` - List fuel rates
- `POST /api/admin/fuel-rates` - Create fuel rate
- `GET /api/admin/fuel-rates/{id}` - Get fuel rate
- `PUT /api/admin/fuel-rates/{id}` - Update fuel rate
- `DELETE /api/admin/fuel-rates/{id}` - Delete fuel rate
- `GET /api/admin/fuel-rates/active/current` - Get active fuel rate

### Distribution Endpoints (requires DISTRIBUTION role)
- `GET /api/trips` - List trips (filtered by assigned user)
- `POST /api/trips` - Create trip assignment
- `GET /api/trips/{id}` - Get trip details

### Logistics Endpoints (requires LOGISTICS role)
- `GET /api/trips/pending` - List pending trips
- `POST /api/trips/{id}/fuel-order` - Create fuel order
- `GET /api/fuel-orders` - List fuel orders
- `GET /api/fuel-points/nearest?lat={lat}&lng={lng}` - Find nearest fuel points

### Records Endpoints (requires RECORDS role)
- `GET /api/fuel-orders/issued` - List issued fuel orders
- `POST /api/fuel-orders/{id}/purchase` - Record fuel purchase
- `GET /api/fuel-purchases` - List fuel purchases

### Driver Endpoints (requires DRIVER role)
- `GET /api/driver/trips/current` - Get current active trip
- `POST /api/driver/trips/{id}/updates` - Submit trip status update

### Reports Endpoints (requires ADMIN role)
- `GET /api/reports/truck-status` - Truck status summary
- `GET /api/reports/fuel-variance` - Fuel variance report
- `GET /api/reports/cost-summary` - Cost summary report
- `GET /api/reports/export/csv?type={variance|cost}` - Export CSV

## Default Users

After seeding, you can login with:

- **Admin**: phone: `1234567890`, password: `password`
- **Distribution**: phone: `1234567891`, password: `password`
- **Logistics**: phone: `1234567892`, password: `password`
- **Records**: phone: `1234567893`, password: `password`
- **Driver**: phone: `1234567894`, password: `password`

## Authentication

All API endpoints (except login) require authentication via Laravel Sanctum. Include the token in the Authorization header:

```
Authorization: Bearer {token}
```

## Fuel Calculation

The system calculates fuel required based on:
- Route distance (km)
- Load type (WITH_LOAD or WITHOUT_LOAD)
- Active fuel rate configuration

Formula: `fuel_required_liters = distance_km * rate_l_per_km`

## Queue Workers

For notifications to work, run the queue worker:

```bash
php artisan queue:work
```

