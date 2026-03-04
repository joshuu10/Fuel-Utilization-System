# Fuel Utilization System - API Documentation

**Base URL:** `http://localhost:8000/api`  
**Authentication:** Laravel Sanctum (Bearer Token)

---

## Authentication

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "phone": "1234567890",
  "password": "password"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Admin User",
      "phone": "1234567890",
      "role": "ADMIN"
    },
    "token": "1|..."
  }
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}
```

### Logout
```http
POST /api/auth/logout
Authorization: Bearer {token}
```

---

## Health Check

### Health Status
```http
GET /api/health
```

**Response:**
```json
{
  "status": "ok",
  "version": "1.0.0",
  "environment": "local",
  "timestamp": "2026-01-14T12:00:00Z",
  "checks": {
    "database": "ok",
    "cache": "ok",
    "queue": "ok"
  }
}
```

---

## Trips

### List Trips
```http
GET /api/trips?status=PENDING_LOGISTICS&page=1
Authorization: Bearer {token}
```

### Create Trip (Distribution)
```http
POST /api/trips
Authorization: Bearer {token}
Content-Type: application/json

{
  "truck_id": 1,
  "driver_id": 1,
  "route_id": 1,
  "load_type": "WITH_LOAD"
}
```

### Get Trip Details
```http
GET /api/trips/{tripId}
Authorization: Bearer {token}
```

### Update Trip Status
```http
PATCH /api/trips/{tripId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "IN_TRANSIT"
}
```

### Pending Trips (Logistics)
```http
GET /api/trips/pending
Authorization: Bearer {token}
```

---

## Route Changes

### Request Route Change (Distribution/Logistics)
```http
POST /api/trips/{tripId}/route-change-request
Authorization: Bearer {token}
Content-Type: application/json

{
  "new_route_id": 2,
  "reason": "Road closure requires alternative route",
  "priority": "HIGH"
}
```

**Priority Values:** `LOW`, `MED`, `HIGH`, `CRITICAL`

### List Pending Route Changes (Admin)
```http
GET /api/route-changes/pending
Authorization: Bearer {token}
```

### Approve Route Change (Admin)
```http
POST /api/route-changes/{routeChangeId}/approve
Authorization: Bearer {token}
```

### Reject Route Change (Admin)
```http
POST /api/route-changes/{routeChangeId}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "rejection_reason": "Route change not justified"
}
```

### List All Route Changes
```http
GET /api/route-changes?status=APPROVED&priority=HIGH
Authorization: Bearer {token}
```

---

## Fuel Orders

### Create Fuel Order (Logistics)
```http
POST /api/trips/{tripId}/fuel-order
Authorization: Bearer {token}
Content-Type: application/json

{
  "fuel_point_id": 1,
  "liters_authorized": 50.0,
  "message_channel": "SMS"
}
```

**Message Channels:** `SMS`, `WHATSAPP`

### List Fuel Orders
```http
GET /api/fuel-orders?status=ISSUED
Authorization: Bearer {token}
```

### Issued Fuel Orders (Records)
```http
GET /api/fuel-orders/issued
Authorization: Bearer {token}
```

---

## Fuel Purchases

### Record Purchase (Records)
```http
POST /api/fuel-orders/{fuelOrderId}/purchase
Authorization: Bearer {token}
Content-Type: application/json

{
  "liters_purchased": 52.0,
  "price_per_liter": 1.5,
  "purchased_at": "2026-01-14 10:00:00",
  "receipt_ref": "REC001"
}
```

### List Purchases
```http
GET /api/fuel-purchases?date_from=2026-01-01&truck_id=1
Authorization: Bearer {token}
```

---

## Reports

### Truck Status Report
```http
GET /api/reports/truck-status
Authorization: Bearer {token}
```

**Response:**
```json
{
  "FREE": 5,
  "ON_ROUTE": 3,
  "IN_SERVICE": 1,
  "total": 9
}
```

### Fuel Variance Report
```http
GET /api/reports/fuel-variance?date_from=2026-01-01&truck_id=1
Authorization: Bearer {token}
```

### Cost Summary Report
```http
GET /api/reports/cost-summary?period=daily&date_from=2026-01-01
Authorization: Bearer {token}
```

**Period Values:** `daily`, `weekly`, `monthly`

### Route Changes Report
```http
GET /api/reports/route-changes?status=APPROVED&priority=HIGH
Authorization: Bearer {token}
```

### Exceptions Report
```http
GET /api/reports/exceptions?type=FUEL_PURCHASE_EXCEPTION
Authorization: Bearer {token}
```

**Exception Types:**
- `FUEL_PURCHASE_EXCEPTION`
- `MISSING_PURCHASE`
- `MISSING_UPDATE`
- `CANCELLED_TRIP`

### Export CSV
```http
GET /api/reports/export/csv?type=variance&date_from=2026-01-01
Authorization: Bearer {token}
```

**Type Values:** `variance`, `cost`

---

## Outbox Messages

### List Messages
```http
GET /api/outbox/messages?status=FAILED&channel=SMS
Authorization: Bearer {token}
```

### Get Message Details
```http
GET /api/outbox/messages/{outboxMessageId}
Authorization: Bearer {token}
```

### Retry Failed Message
```http
POST /api/outbox/messages/{outboxMessageId}/retry
Authorization: Bearer {token}
```

---

## Admin Endpoints

### Trucks
- `GET /api/admin/trucks` - List trucks
- `POST /api/admin/trucks` - Create truck
- `GET /api/admin/trucks/{id}` - Get truck
- `PUT /api/admin/trucks/{id}` - Update truck
- `DELETE /api/admin/trucks/{id}` - Delete truck

### Drivers
- `GET /api/admin/drivers` - List drivers
- `POST /api/admin/drivers` - Create driver
- `GET /api/admin/drivers/{id}` - Get driver
- `PUT /api/admin/drivers/{id}` - Update driver
- `DELETE /api/admin/drivers/{id}` - Delete driver

### Routes
- `GET /api/admin/routes` - List routes
- `POST /api/admin/routes` - Create route
- `GET /api/admin/routes/{id}` - Get route
- `PUT /api/admin/routes/{id}` - Update route
- `DELETE /api/admin/routes/{id}` - Delete route

### Fuel Points
- `GET /api/admin/fuel-points` - List fuel points
- `GET /api/admin/fuel-points/nearest?lat=0.0&lng=0.0` - Nearest fuel points
- `POST /api/admin/fuel-points` - Create fuel point
- `PUT /api/admin/fuel-points/{id}` - Update fuel point
- `DELETE /api/admin/fuel-points/{id}` - Delete fuel point

### Fuel Rates
- `GET /api/admin/fuel-rates` - List fuel rates
- `GET /api/admin/fuel-rates/active/current` - Get active rate
- `POST /api/admin/fuel-rates` - Create fuel rate
- `PUT /api/admin/fuel-rates/{id}` - Update fuel rate

---

## Driver Endpoints

### Current Trip
```http
GET /api/driver/trips/current
Authorization: Bearer {token}
```

### Update Trip Status
```http
POST /api/driver/trips/{tripId}/updates
Authorization: Bearer {token}
Content-Type: application/json

{
  "update_type": "REFUELED",
  "message": "Refueled successfully",
  "lat": 0.0,
  "lng": 0.0
}
```

**Update Types:** `ARRIVED_STATION`, `REFUELED`, `CHECKPOINT`, `ARRIVED_DESTINATION`, `NOTE`

---

## Error Responses

### Validation Error (422)
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "truck_id": ["The truck id field is required."]
  }
}
```

### Unauthorized (401)
```json
{
  "message": "Unauthenticated."
}
```

### Forbidden (403)
```json
{
  "message": "Unauthorized."
}
```

### Not Found (404)
```json
{
  "message": "No query results for model [App\\Models\\Trip] 1"
}
```

---

## Response Format

All successful responses follow this format:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

Paginated responses:
```json
{
  "data": [ ... ],
  "current_page": 1,
  "per_page": 15,
  "total": 100,
  "last_page": 7
}
```
