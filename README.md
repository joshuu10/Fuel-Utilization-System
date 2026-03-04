# Fuel Utilization, Route Assignment, Fuel Planning & Tracking System

A comprehensive full-stack system for managing fuel utilization, route assignments, and tracking for trucks dispatched by a Distribution Centre.

## Project Structure

```
.
├── backend/          # Laravel 11 REST API
├── frontend/         # React + Material UI frontend
└── README.md         # This file
```

## Quick Start

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
composer install
```

3. Copy environment file:
```bash
cp .env.example .env
```

4. Generate application key:
```bash
php artisan key:generate
```

5. Configure database in `.env`:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fuel_utilization
DB_USERNAME=root
DB_PASSWORD=
```

6. Run migrations and seeders:
```bash
php artisan migrate --seed
```

7. Start the server:
```bash
php artisan serve
```

8. Start queue worker (for notifications):
```bash
php artisan queue:work
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment file:
```bash
cp .env.example .env
```

4. Start development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Default Login Credentials

After seeding, you can login with:

- **Admin**: phone: `1234567890`, password: `password`
- **Distribution**: phone: `1234567891`, password: `password`
- **Logistics**: phone: `1234567892`, password: `password`
- **Records**: phone: `1234567893`, password: `password`
- **Driver**: phone: `1234567894`, password: `password`

## System Workflow

1. **Distribution** assigns a trip:
   - Selects truck (must be FREE), driver, route, and load type
   - System calculates fuel required based on distance and rate
   - Trip status: PENDING_LOGISTICS

2. **Logistics** creates fuel order:
   - Views pending trips
   - System suggests nearest fuel points
   - Creates fuel order with authorized liters
   - Sends SMS/WhatsApp to driver
   - Trip status: FUELING_ASSIGNED

3. **Records Management** records purchase:
   - Views issued fuel orders
   - Records actual liters purchased, price, time
   - System calculates variance
   - Trip status: FUELED

4. **Driver** updates status:
   - Receives fueling instruction via SMS/WhatsApp
   - Updates trip status (arrived station, refueled, checkpoint, destination)
   - Trip status: IN_TRANSIT → COMPLETED

## Features

- ✅ Role-based access control (RBAC)
- ✅ Trip assignment with automatic fuel calculation
- ✅ Nearest fuel point suggestion (Haversine formula)
- ✅ SMS/WhatsApp notifications (queue-based with Twilio support)
- ✅ Fuel purchase recording with variance tracking and exception flags
- ✅ Driver mobile-friendly interface
- ✅ Comprehensive reporting (truck status, fuel variance, cost summary, route changes, exceptions)
- ✅ CSV export functionality
- ✅ Full audit trail logging
- ✅ **Route Change Management** - Request, approve, and track route changes with fuel recalculation
- ✅ **Tolerance Configuration** - Configurable fuel purchase tolerance with automatic exception detection
- ✅ **Health Check Endpoint** - System monitoring and status
- ✅ **Outbox Message Management** - View and retry failed notifications
- ✅ **Automated Tests** - Critical business rules covered

## Documentation

- **API Documentation:** `docs/API_Docs.md`
- **User Guide:** `docs/User_Guide.md`
- **Admin Guide:** `docs/Admin_Guide.md`
- **Deployment Notes:** `docs/Deployment_Notes.md`
- **Audit Report:** `docs/Audit_Report.md`
- **Audit Checklist:** `docs/Audit_Checklist.md`

## Technology Stack

### Backend
- Laravel 11
- MySQL
- Laravel Sanctum (authentication)
- Laravel Queue (notifications)

### Frontend
- React 18
- Material UI 5
- React Router 6
- React Query (TanStack Query)
- Axios
- MUI DataGrid

## Fuel Calculation

The system calculates fuel required using:

```
fuel_required_liters = route.distance_km * rate_l_per_km
```

Where `rate_l_per_km` depends on load type:
- WITH_LOAD → `with_load_rate_l_per_km`
- WITHOUT_LOAD → `without_load_rate_l_per_km`

Rates are configurable by Admin and stored as snapshots in trips for audit purposes.

## New Features (Latest Update)

### Route Change Management
- Request route changes for trips (Distribution/Logistics)
- Admin approval workflow with priority levels
- Automatic fuel recalculation on approval
- Preserves historical snapshots for audit
- Notifications to affected parties

### Tolerance & Exceptions
- Configurable fuel purchase tolerance (percentage and absolute)
- Automatic exception flagging for over/under tolerance purchases
- Missing receipt detection
- Exceptions report for management review

### Enhanced Notifications
- Queue-based notification delivery (reliable)
- Twilio SMS integration (with fallback)
- Outbox message tracking and retry
- Status monitoring (QUEUED, SENT, FAILED)

### Enhanced Reports
- Route changes report with before/after details
- Exceptions report (purchase exceptions, missing purchases, missing updates, canceled trips)
- Improved filtering and export options

### System Monitoring
- Health check endpoint (`GET /api/health`)
- Database, cache, and queue status checks
- Application version tracking

## Testing

Run automated tests:

```bash
cd backend
php artisan test
```

Test coverage includes:
- Fuel calculation by load state
- Truck assignment validation
- Route change workflow and audit trail
- Variance and exception computation

## Queue Worker

**Important:** Start the queue worker for notifications to be sent:

```bash
php artisan queue:work
```

For production, use Supervisor or systemd (see `docs/Deployment_Notes.md`).

## License

MIT

