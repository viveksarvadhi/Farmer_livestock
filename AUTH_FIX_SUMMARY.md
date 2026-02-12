# Authentication 401 Error - Fix Summary

## Problem
- Users getting `401 Unauthorized` errors when the app tries to fetch data
- Dashboard failing with "Failed to fetch data" 
- No automatic logout/redirect when token expires or is invalid

## Root Causes
1. Token expired or was never saved properly
2. No 401 error handling in API interceptor
3. Auth state not re-checked when app resumes from background
4. Network issues preventing initial authentication

## Changes Made

### 1. API Interceptor Enhancement (`services/api.ts`)
**Added 401 Handler:**
- Detects `401 Unauthorized` responses
- Automatically clears invalid/expired tokens from AsyncStorage
- Logs clear messages for debugging
- Allows AuthContext to detect token removal and redirect to login

**Network Error Logging:**
- Enhanced logging for network errors
- Shows exact URL being called
- Suggests troubleshooting steps (WiFi, firewall)

### 2. AuthContext Improvements (`context/AuthContext.tsx`)
**App State Monitoring:**
- Added listener for when app comes to foreground
- Re-validates token existence when app resumes
- Automatically logs out if token was cleared by 401 interceptor
- Ensures immediate redirect to login screen

**Better State Management:**
- Explicitly sets `user` to `null` when no token found
- More reliable logout flow

### 3. Dashboard Error Handling (`app/(app)/dashboard.tsx`)
**Better 401 Detection:**
- Catches 401 errors gracefully
- Logs useful context for debugging
- Relies on API interceptor for cleanup

### 4. Backend Routes (`backend/routes/adminRoutes.js`)
**Alias Route:**
- Added `/api/admin/disease-states` as alias to `/api/admin/state-disease-analysis`
- Ensures backward compatibility

### 5. Backend Health Check (`backend/server.js`)
**New Endpoint:**
- Added `/health` endpoint for quick connectivity tests
- Returns `{ status: 'ok', timestamp: '...' }`

## How to Test

### 1. Start Backend
```bash
cd backend
npm run dev
# Should show: Server is running on port 5000
# And: Access from network: http://192.168.2.25:5000
```

### 2. Test Backend Connectivity
```bash
# From your Mac:
curl http://localhost:5000/health
curl http://192.168.2.25:5000/health

# From phone browser (same WiFi):
# Visit: http://192.168.2.25:5000/health
# Should see: {"status":"ok","timestamp":"..."}
```

### 3. Start Frontend
```bash
cd frontend/my-app
npx expo start
# Scan QR code from phone (ensure LAN mode, not Tunnel)
```

### 4. Test Auth Flow
1. **Open app on phone**
   - Should show login screen if not logged in
   - Check console for: `[API Request] POST http://192.168.2.25:5000/api/auth/login`

2. **Login with credentials**
   - Email: your farmer email
   - Password: your password
   - Should save token and redirect to dashboard

3. **Check Dashboard**
   - Should load livestock stats
   - Check console for: `[API Request] GET http://192.168.2.25:5000/api/livestock`
   - If 401, you'll see: `[API 401 Unauthorized] Token invalid or expired. Logging out...`
   - App will redirect to login automatically

4. **Test Admin Map**
   - Login as admin
   - Navigate to India Disease Analysis
   - Should load map data
   - Check console for: `[API Request] GET http://192.168.2.25:5000/api/admin/state-disease-analysis`

### 5. Test 401 Auto-Logout
To verify the 401 handler works:
1. Login successfully
2. In terminal, manually clear the token:
   ```bash
   # In Expo dev tools, run this in console:
   AsyncStorage.removeItem('token')
   ```
3. Pull to refresh dashboard
4. Should see 401 error in logs
5. App should redirect to login screen automatically

## Troubleshooting

### Still Getting 401 After Login?
1. **Check if token is saved:**
   - Look for console log: `AuthContext.login: stored values`
   - Should show token and user data

2. **Verify backend received correct credentials:**
   - Check backend logs for `/api/auth/login` request
   - Should return `{ token: '...', farmer: {...} }`

3. **Check Authorization header:**
   - Look for console log: `[API Request] GET ...`
   - Token should be sent in Authorization header

### Network Error / Can't Reach Server?
1. **Ensure phone and Mac on same WiFi**
2. **Get Mac's IP:**
   ```bash
   ipconfig getifaddr en0
   # Use this IP in the app
   ```
3. **Test from phone browser:**
   - Visit: `http://<MAC_IP>:5000/health`
   - If timeout, check firewall

4. **Disable macOS Firewall temporarily:**
   ```bash
   sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate off
   ```

5. **Use API Debug Screen:**
   - Navigate to `/(admin)/api-debug` in app
   - Enter: `http://192.168.2.25:5000/api`
   - Tap "Save Override"
   - Reload app

### Using Expo Tunnel (Alternative)
If network blocks LAN:
```bash
cd frontend/my-app
npx expo start --tunnel
# Scan the new QR code
```

## What Happens Now

### When 401 Occurs:
1. API interceptor detects 401 response
2. Clears token and user from AsyncStorage
3. Logs error message
4. AuthContext detects missing token (on next check or app resume)
5. Redirects user to login screen
6. User logs in again with valid credentials
7. New token saved
8. App works normally

### Logs to Watch:
```
[API Request] POST http://192.168.2.25:5000/api/auth/login
AuthContext.login: saving token and user
[API Request] GET http://192.168.2.25:5000/api/livestock
Dashboard: Data loaded successfully
```

### If 401:
```
[API Request] GET http://192.168.2.25:5000/api/livestock
[API 401 Unauthorized] Token invalid or expired. Logging out...
AuthContext: Token cleared, logging out
Auth State Changed: { user: null, inAuthGroup: false, ... }
```

## Files Changed
1. `frontend/my-app/services/api.ts` - Added 401 handler and network logging
2. `frontend/my-app/context/AuthContext.tsx` - Added app state monitoring
3. `frontend/my-app/app/(app)/dashboard.tsx` - Better error handling
4. `backend/routes/adminRoutes.js` - Added alias route
5. `backend/server.js` - Added /health endpoint

## Next Steps
1. Login to the app
2. Check console logs for `[API Request]` messages
3. Verify token is saved and sent in requests
4. If 401 persists, check backend authentication logic
5. Use API debug screen to override base URL if needed
