# Fuel Utilization System - Admin Guide

## Overview

This guide covers administrative functions including master data management, route change approvals, system configuration, and reporting.

---

## Master Data Management

### Trucks

**Create Truck:**
1. Navigate to "Admin → Trucks"
2. Click "Add Truck"
3. Enter:
   - Plate Number
   - Model
   - Current Location (optional)
   - Status (FREE, ON_ROUTE, IN_SERVICE)
4. Save

**Update Truck Status:**
- Set to IN_SERVICE for maintenance
- System automatically updates to ON_ROUTE when trip assigned
- System automatically updates to FREE when trip completed

### Drivers

**Create Driver:**
1. Navigate to "Admin → Drivers"
2. Click "Add Driver"
3. Enter:
   - Name
   - Phone Number
   - WhatsApp Number (optional)
   - License Number
4. Save

### Routes

**Create Route:**
1. Navigate to "Admin → Routes"
2. Click "Add Route"
3. Enter:
   - Route Name
   - Route Code
   - Point A: Name, Latitude, Longitude
   - Point B: Name, Latitude, Longitude
   - Distance (km)
4. Save

**Note:** Distance is critical for fuel calculation accuracy.

### Fuel Points (Stations)

**Create Fuel Point:**
1. Navigate to "Admin → Fuel Points"
2. Click "Add Fuel Point"
3. Enter:
   - Name
   - Address
   - Latitude, Longitude
   - Contact Information
4. Save

**Nearest Fuel Points:**
- System automatically suggests nearest stations when creating fuel orders
- Uses Haversine formula for distance calculation

### Fuel Rates

**Configure Fuel Rates:**
1. Navigate to "Admin → Fuel Rates"
2. Click "Add Rate"
3. Enter:
   - With Load Rate (L/km)
   - Without Load Rate (L/km)
   - Effective From (date)
4. Set as Active
5. Save

**Important:**
- Only one rate can be active at a time
- New rate automatically deactivates previous rate
- Rates are snapshotted in trips for audit purposes

### Users

**Create User:**
1. Navigate to "Admin → Users"
2. Click "Add User"
3. Enter:
   - Name
   - Phone Number
   - Email (optional)
   - Role (ADMIN, DISTRIBUTION, LOGISTICS, RECORDS, DRIVER)
   - Password
4. Save

**Roles:**
- **ADMIN:** Full access
- **DISTRIBUTION:** Trip assignment, route change requests
- **LOGISTICS:** Fuel order creation, route change requests
- **RECORDS:** Purchase recording
- **DRIVER:** Trip updates, status changes

---

## Route Change Management

### Approving Route Changes

1. Navigate to "Route Changes → Pending"
2. View pending requests sorted by priority (CRITICAL → LOW)
3. Click on a request to view details:
   - Old route vs new route
   - Reason for change
   - Priority level
   - Requested by
4. Review fuel recalculation:
   - Old fuel required
   - New fuel required
   - Difference
5. **Approve:**
   - Click "Approve"
   - System automatically:
     - Updates trip with new route
     - Recalculates fuel requirements
     - Preserves old snapshots in route change record
     - Marks old fuel order as SUPERSEDED (if exists)
     - Sends notifications to affected parties
6. **Reject:**
   - Click "Reject"
   - Enter rejection reason (required)
   - Submit
   - Notifies requester

### Route Change History

1. Navigate to "Route Changes → All"
2. View all route changes (pending, approved, rejected)
3. Filter by status, priority, date range
4. Export to CSV for reporting

---

## System Configuration

### Tolerance Settings

**Configure Fuel Tolerance:**
1. Navigate to "Admin → System Config" (or via database)
2. Update:
   - `fuel_tolerance_percent`: Percentage tolerance (default: 5%)
   - `fuel_tolerance_liters`: Absolute tolerance in liters (default: 2L)
3. Save

**How Tolerance Works:**
- Purchase is flagged as exception if it exceeds either:
  - Percentage tolerance: `|purchased - authorized| / authorized * 100 > tolerance_percent`
  - Absolute tolerance: `|purchased - authorized| > tolerance_liters`
- Exception types:
  - `OVER_TOLERANCE`: Purchased more than allowed
  - `UNDER_TOLERANCE`: Purchased less than allowed
  - `MISSING_RECEIPT`: No receipt reference provided

---

## Reports and Analytics

### Truck Status Report

1. Navigate to "Reports → Truck Status"
2. View:
   - Count of trucks by status (FREE, ON_ROUTE, IN_SERVICE)
   - Total trucks
3. Use for fleet visibility

### Fuel Variance Report

1. Navigate to "Reports → Fuel Variance"
2. View:
   - Planned vs authorized vs purchased fuel
   - Variance in liters and percentage
   - By trip, truck, driver, route, station
3. Filter by date range, truck, etc.
4. Export to CSV

### Cost Summary Report

1. Navigate to "Reports → Cost Summary"
2. View:
   - Total fuel cost by period (daily, weekly, monthly)
   - Total liters purchased
   - Number of transactions
3. Filter by date range
4. Export to CSV

### Route Changes Report

1. Navigate to "Reports → Route Changes"
2. View:
   - All route changes with before/after details
   - Fuel difference
   - Approval/rejection status
   - Requested by, approved by
3. Filter by status, priority, date range
4. Export to CSV

### Exceptions Report

1. Navigate to "Reports → Exceptions"
2. View:
   - **Fuel Purchase Exceptions:** Over/under tolerance, missing receipt
   - **Missing Purchases:** Fuel orders without purchase records (>24 hours)
   - **Missing Updates:** Trips in transit too long without updates (>2 days)
   - **Canceled Trips:** All canceled trips
3. Filter by exception type
4. Use for identifying issues and follow-up actions

---

## Outbox Messages

### Viewing Notifications

1. Navigate to "Admin → Outbox Messages"
2. View all sent notifications (SMS, WhatsApp)
3. Filter by:
   - Status (QUEUED, SENT, FAILED)
   - Channel (SMS, WhatsApp)
   - Date range
4. View message details, recipient, timestamp

### Retrying Failed Messages

1. Navigate to "Outbox Messages"
2. Filter by status: FAILED
3. Click on failed message
4. Click "Retry"
5. Message is re-queued for sending

---

## Audit Trail

### Viewing Audit Logs

1. Access audit logs via database or API
2. View all logged actions:
   - Trip created
   - Fuel order issued
   - Purchase recorded
   - Route change requested/approved/rejected
3. Each log includes:
   - User who performed action
   - Action type
   - Entity (trip, order, etc.)
   - Before/after snapshots (JSON)
   - Timestamp

**Use Cases:**
- Investigate discrepancies
- Track who made changes
- Compliance and audit requirements

---

## Dashboard

### Admin Dashboard

View at-a-glance:
- Truck status counts
- Active trips
- Pending route changes (by priority)
- Recent exceptions
- Total fuel cost (current period)

---

## Best Practices

### Route Management
- Keep route distances accurate
- Update routes when roads change
- Use descriptive route names

### Fuel Rate Management
- Review and update rates regularly
- Document rate changes with effective dates
- Keep historical rates for audit

### Route Change Approvals
- Review priority levels carefully
- CRITICAL: Emergency situations
- HIGH: Significant impact
- MED: Normal changes
- LOW: Minor adjustments
- Always provide clear rejection reasons

### Exception Handling
- Review exceptions report daily
- Follow up on missing purchases
- Investigate over-tolerance purchases
- Ensure receipt references are provided

### User Management
- Assign appropriate roles
- Deactivate users who leave
- Regularly review user access

---

## Troubleshooting

### Queue Jobs Not Running
- **Issue:** Notifications not being sent
- **Solution:** Ensure queue worker is running: `php artisan queue:work`

### Database Errors
- **Issue:** Migration errors
- **Solution:** Run migrations: `php artisan migrate`

### Notification Failures
- **Issue:** SMS/WhatsApp not sending
- **Solution:**
  - Check Twilio credentials (for SMS)
  - Check outbox messages for error details
  - Retry failed messages
  - Verify queue worker is running

### Route Change Not Updating Trip
- **Issue:** Trip not updating after approval
- **Solution:**
  - Check route change status
  - Verify fuel recalculation
  - Check audit logs for errors

---

## Security

### Access Control
- All endpoints require authentication
- Role-based access enforced
- API tokens expire (configure in Sanctum)

### Data Protection
- Passwords are hashed
- Sensitive data logged in audit trail
- Input validation on all endpoints

### Recommendations
- Regularly rotate API tokens
- Review audit logs for suspicious activity
- Keep user roles minimal (principle of least privilege)

---

## Maintenance

### Regular Tasks
1. **Daily:**
   - Review exceptions report
   - Check pending route changes
   - Monitor queue worker

2. **Weekly:**
   - Review fuel variance trends
   - Check for missing purchases/updates
   - Review route change patterns

3. **Monthly:**
   - Review fuel rates (update if needed)
   - Audit user access
   - Export and archive reports

### Backup
- Database backups (recommended: daily)
- Configuration backups
- Audit log retention policy

---

## Support

For technical issues:
- Check Laravel logs: `storage/logs/laravel.log`
- Review queue logs
- Check database connection
- Verify environment configuration
