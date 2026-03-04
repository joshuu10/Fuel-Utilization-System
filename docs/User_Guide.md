# Fuel Utilization System - User Guide

## Overview

The Fuel Utilization Tracking System helps manage fuel orders, route assignments, and tracking for trucks. This guide explains how to use the system for each user role.

---

## Login

1. Navigate to the login page
2. Enter your phone number and password
3. Click "Login"

**Default Credentials:**
- **Distribution:** phone: `1234567891`, password: `password`
- **Logistics:** phone: `1234567892`, password: `password`
- **Records:** phone: `1234567893`, password: `password`
- **Driver:** phone: `1234567894`, password: `password`

---

## Distribution User Guide

### Assigning a Trip

1. Navigate to "Assign Trip"
2. Select:
   - **Truck** (must be FREE)
   - **Driver**
   - **Route** (from Point A to Point B)
   - **Load Type** (WITH_LOAD or WITHOUT_LOAD)
3. Click "Create Trip"
4. System automatically calculates fuel required based on route distance and load type
5. Trip status: **PENDING_LOGISTICS**

### Viewing Your Trips

1. Navigate to "My Trips"
2. View all trips you've assigned
3. Filter by status if needed
4. Click on a trip to view details

### Requesting Route Change

1. Navigate to trip details
2. Click "Request Route Change"
3. Select new route
4. Enter reason (required)
5. Select priority: LOW, MED, HIGH, or CRITICAL
6. Submit request
7. Wait for Admin approval

---

## Logistics User Guide

### Viewing Pending Trips

1. Navigate to "Pending Trips"
2. View all trips waiting for fuel order assignment
3. Click on a trip to view details

### Creating Fuel Order

1. Navigate to "Pending Trips"
2. Select a trip
3. Click "Create Fuel Order"
4. Select fuel station (system suggests nearest stations)
5. Enter authorized liters
6. Select notification channel (SMS or WhatsApp)
7. Click "Issue Order"
8. System sends notification to driver
9. Trip status: **FUELING_ASSIGNED**

### Requesting Route Change

Same as Distribution user (see above)

---

## Records User Guide

### Viewing Issued Fuel Orders

1. Navigate to "Issued Orders"
2. View all fuel orders waiting for purchase recording
3. Filter by date or truck if needed

### Recording Fuel Purchase

1. Navigate to "Issued Orders"
2. Select a fuel order
3. Click "Record Purchase"
4. Enter:
   - **Liters Purchased** (actual amount)
   - **Price Per Liter**
   - **Purchase Date/Time**
   - **Receipt Reference** (recommended)
5. Click "Save"
6. System calculates variance and checks tolerance
7. If variance exceeds tolerance, exception flag is set
8. Fuel order status: **FUELED**

### Viewing Purchases

1. Navigate to "Purchases"
2. View all recorded purchases
3. Check exception flags for over/under tolerance purchases
4. Export to CSV if needed

---

## Driver User Guide

### Viewing Current Trip

1. Navigate to "My Trip"
2. View current active trip details:
   - Truck information
   - Route (Point A → Point B)
   - Fuel station details
   - Fuel amount to fill
   - Trip status

### Updating Trip Status

1. Navigate to "My Trip"
2. Click "Update Status"
3. Select update type:
   - **ARRIVED_STATION** - When you arrive at fuel station
   - **REFUELED** - After refueling (auto-updates trip to IN_TRANSIT)
   - **CHECKPOINT** - At a checkpoint along the route
   - **ARRIVED_DESTINATION** - When you reach destination (completes trip)
   - **NOTE** - General update/note
4. Enter optional message
5. Optionally add GPS coordinates
6. Click "Submit"

### Receiving Notifications

- You'll receive SMS or WhatsApp when:
  - Fuel order is issued
  - Route change is approved/rejected
- Notifications include trip details and instructions

---

## Common Features

### Viewing Trip Details

Click on any trip to see:
- Trip information (truck, driver, route, load type)
- Fuel requirements (planned, authorized, purchased)
- Status timeline
- Updates/notes
- Route change history (if any)

### Filtering and Search

Most list pages support:
- Status filters
- Date range filters
- Search by truck, driver, or route

### Exporting Data

- Reports can be exported to CSV
- Click "Export CSV" on report pages

---

## Understanding Statuses

### Trip Statuses
- **PENDING_LOGISTICS** - Assigned, waiting for fuel order
- **FUELING_ASSIGNED** - Fuel order issued, waiting for refueling
- **IN_TRANSIT** - Trip in progress
- **COMPLETED** - Trip finished
- **CANCELLED** - Trip cancelled

### Truck Statuses
- **FREE** - Available for assignment
- **ON_ROUTE** - Currently on a trip
- **IN_SERVICE** - Maintenance/service (cannot be assigned)

### Fuel Order Statuses
- **ISSUED** - Order created, notification sent
- **ACKNOWLEDGED** - Driver acknowledged
- **FUELED** - Purchase recorded
- **SUPERSEDED** - Replaced by new order (route change)

---

## Troubleshooting

### Cannot Assign Truck
- **Issue:** "Truck is not available"
- **Solution:** Truck must be in FREE status. Check truck status or wait for current trip to complete.

### Cannot Create Fuel Order
- **Issue:** "Trip is not in pending logistics status"
- **Solution:** Trip must be in PENDING_LOGISTICS status. Check trip status.

### Purchase Exception Flagged
- **Issue:** Purchase marked as exception
- **Solution:** Variance exceeded tolerance. Check exception notes for details. This is normal if actual purchase differs significantly from authorized amount.

### Route Change Rejected
- **Issue:** Route change request rejected
- **Solution:** Check rejection reason provided by Admin. You may submit a new request with better justification.

---

## Tips

1. **Always provide receipt reference** when recording purchases to avoid exception flags
2. **Update trip status regularly** as a driver to keep logistics informed
3. **Check nearest fuel stations** before creating fuel orders
4. **Request route changes early** if you know route needs to change
5. **Review variance reports** regularly to identify patterns

---

## Support

For issues or questions:
- Contact your system administrator
- Check audit logs for action history
- Review exception reports for flagged items
