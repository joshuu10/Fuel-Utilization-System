# CSRF Token Mismatch Fix

## Issue
When making DELETE/PUT/POST requests to API endpoints, you were getting:
- Error: "CSRF token mismatch"
- HTTP Status: 419

## Root Cause
The application was configured to use stateful Sanctum authentication (cookies + CSRF), but the frontend is using Bearer token authentication. Laravel was still trying to validate CSRF tokens for API routes.

## Solution Applied

### 1. Excluded All API Routes from CSRF Verification

**File:** `backend/bootstrap/app.php`
- Changed CSRF exception from `'api/auth/login'` to `'api/*'`
- This excludes all API routes from CSRF validation

**File:** `backend/app/Http/Middleware/VerifyCsrfToken.php`
- Updated to exclude all API routes

### 2. Removed Stateful Middleware

**File:** `backend/bootstrap/app.php`
- Removed `EnsureFrontendRequestsAreStateful` middleware from API group
- This middleware is only needed for cookie-based authentication
- Since we're using Bearer tokens, it's not needed

### 3. Updated CORS Configuration

**File:** `backend/config/cors.php`
- Added common frontend origins
- Ensured `supports_credentials` is true (for future cookie support if needed)

## Why This Works

When using Bearer token authentication:
- No cookies are sent/received
- No CSRF tokens are needed
- Authentication is stateless (token in Authorization header)
- CSRF protection is not required

## Testing

After these changes, you should be able to:
- ✅ Delete routes without CSRF errors
- ✅ Make all API requests (GET, POST, PUT, DELETE) without CSRF issues
- ✅ Use Bearer token authentication seamlessly

## If You Need Stateful Authentication Later

If you want to switch to cookie-based authentication:

1. Uncomment the `EnsureFrontendRequestsAreStateful` middleware
2. Remove `'api/*'` from CSRF exceptions
3. Update frontend to:
   - Get CSRF cookie first: `GET /sanctum/csrf-cookie`
   - Use cookies instead of Bearer tokens
   - Include CSRF token in requests

## Current Authentication Flow

1. Frontend sends login request → Gets Bearer token
2. Frontend stores token in localStorage
3. Frontend includes token in `Authorization: Bearer {token}` header
4. Laravel validates token via Sanctum
5. No CSRF validation needed (stateless)

This is the recommended approach for API-only applications.
