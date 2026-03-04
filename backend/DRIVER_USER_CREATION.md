# Driver User Account Auto-Creation

## Overview

When an Admin creates a driver via the admin interface, the system now automatically creates a corresponding User account with the DRIVER role.

## Implementation Details

### Backend Changes

**File:** `backend/app/Http/Controllers/Api/Admin/DriverController.php`

#### Create Driver (`store` method)
- Automatically creates a User with DRIVER role when a driver is created
- Uses driver's name and phone for the user account
- Default password: `password` (if not provided)
- Email is optional
- Links driver to the created user

#### Update Driver (`update` method)
- Updates associated user if exists
- Creates user if driver doesn't have one
- Ensures user always has DRIVER role
- Updates user's name, phone, email, and password if provided

#### Validation
- Phone number must be unique in drivers table
- Phone number can be shared with other DRIVER users, but not with non-driver users
- Email must be unique in users table
- Password minimum 8 characters (if provided)

### Frontend Changes

**File:** `frontend/src/pages/admin/Drivers.jsx`

#### Form Fields
- Added email field (optional)
- Added password field (optional)
- Shows user account info when editing existing driver
- Password field shows helpful hints

#### Display
- Added "User Account" column showing user info
- Shows user role in the list

## How It Works

### Creating a New Driver

1. Admin fills in driver details (name, phone, license, etc.)
2. Optionally provides email and password
3. System automatically:
   - Creates User with DRIVER role
   - Uses driver's name and phone
   - Sets default password "password" if not provided
   - Links driver to the user

### Updating a Driver

1. Admin updates driver details
2. System automatically:
   - Updates associated user's name, phone, email
   - Updates password only if new password provided
   - Creates user if driver doesn't have one
   - Ensures user has DRIVER role

### Login Credentials

**Default:**
- Phone: Driver's phone number
- Password: `password`

**Custom:**
- Email: If provided during creation
- Password: If provided during creation/update

## Example

**Creating Driver:**
```json
POST /api/admin/drivers
{
  "name": "John Doe",
  "phone": "1234567890",
  "license_no": "DL12345",
  "email": "john@example.com",
  "password": "secure123"
}
```

**Result:**
- Driver created with ID 1
- User created with:
  - name: "John Doe"
  - phone: "1234567890"
  - email: "john@example.com"
  - role: "DRIVER"
  - password: hashed "secure123"
- Driver linked to User via `user_id`

## Notes

- If a driver is deleted, the associated user is NOT automatically deleted (commented out in code)
- You can manually link a driver to an existing user by providing `user_id`
- Phone numbers can be shared between DRIVER users, but not with other roles
- Email is optional but recommended for better login experience
