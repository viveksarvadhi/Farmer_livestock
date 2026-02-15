# Quick Testing Guide - Token Refresh Implementation

## How to Test the Fix

### 1. Fresh Login Test
```bash
# Start backend
cd backend
npm start

# Start frontend in separate terminal
cd frontend/my-app
npm start
```

**Steps:**
1. Open app and login
2. Check logs for: `stored values { storedToken: '...', storedUser: '...' }`
3. Verify both `token` and `refreshToken` are in AsyncStorage

**Expected:**
- Login succeeds
- Dashboard loads without errors
- No 401 errors in console

### 2. Token Refresh Test (Manual)

**Simulate expired token:**

Option A - Fast Test (Temporary Token):
1. Login normally
2. In backend, temporarily change token expiration to 10 seconds:
   ```javascript
   // In backend/utils/authUtils.js
   generateToken: (payload) => {
       return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '10s' });
   }
   ```
3. Restart backend
4. Login again
5. Wait 15 seconds
6. Make any API call (e.g., refresh dashboard)
7. Watch logs for: `[API 401] Attempting to refresh token...`

**Expected:**
- Token expires after 10s
- API call gets 401
- Automatic refresh occurs
- Request retries successfully
- No logout/redirect to login

Option B - Real-World Test:
1. Login normally (7-day token)
2. Manually set token expiration date to past in AsyncStorage
3. Force app reload
4. Check if refresh happens automatically

### 3. Expired Refresh Token Test

**Steps:**
1. Login normally
2. In backend, temporarily set refresh token expiration to 5 seconds:
   ```javascript
   generateRefreshToken: (payload) => {
       return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5s' });
   }
   ```
3. Restart backend
4. Login again
5. Wait 15 seconds
6. Make API call

**Expected:**
- Access token expires
- Refresh attempt fails (refresh token also expired)
- User gets logged out
- Redirected to login screen

### 4. Multiple Concurrent Requests Test

**Steps:**
1. Set token expiration to 10s (see Option A above)
2. Login
3. Wait 15s
4. Navigate to a screen that makes multiple API calls simultaneously (e.g., Dashboard)

**Expected:**
- All requests get 401
- Only ONE refresh token request is made
- All requests queued and retried with new token
- All API calls succeed

### 5. Token Expiration Warning Test

**Steps:**
1. Login normally
2. Background the app
3. Wait 5 minutes
4. Bring app to foreground
5. Check logs

**Expected:**
- Log shows: `AuthContext: Token will expire soon. Consider refreshing.`
- No logout occurs
- App continues working

## Key Log Messages to Watch For

### Success Indicators ✅
```
[API 401] Attempting to refresh token...
[API 401] Token refreshed successfully
AuthContext.login: stored values { storedToken: '...', storedUser: '...' }
```

### Error Indicators ❌
```
[API 401] Token refresh failed. Logging out...
AuthContext: Token cleared, logging out
Failed to clear auth data: ...
```

## Debugging Tips

### Check Token Storage
```javascript
// In React Native Debugger console
import AsyncStorage from '@react-native-async-storage/async-storage';

AsyncStorage.getItem('token').then(console.log);
AsyncStorage.getItem('refreshToken').then(console.log);
AsyncStorage.getItem('user').then(console.log);
```

### Decode Token to Check Expiration
```javascript
import { jwtDecode } from 'jwt-decode';
import AsyncStorage from '@react-native-async-storage/async-storage';

AsyncStorage.getItem('token').then(token => {
  const decoded = jwtDecode(token);
  console.log('Token expires:', new Date(decoded.exp * 1000));
  console.log('Time remaining:', decoded.exp - (Date.now() / 1000), 'seconds');
});
```

### Monitor Network Requests
Enable Axios logging in api.ts:
```typescript
// Already enabled in the interceptor
console.log('[API Request]', config.method?.toUpperCase(), fullUrl);
```

## Common Issues

### Issue: Refresh token not stored
**Symptom:** Refresh fails immediately with "No refresh token available"
**Fix:** Ensure backend is returning `refreshToken` in login/register response

### Issue: Infinite refresh loop
**Symptom:** Console spammed with refresh attempts
**Fix:** Check if refresh endpoint itself requires auth (it shouldn't)

### Issue: User logged out unexpectedly
**Symptom:** User redirected to login without 401 error
**Fix:** Check if token is being cleared elsewhere (e.g., manual AsyncStorage.clear())

### Issue: TypeScript errors
**Symptom:** App won't compile
**Fix:** Run `npm install jwt-decode` in frontend/my-app

## Rollback Instructions

If issues occur in production:

1. **Backend Rollback:**
   ```javascript
   // In backend/utils/authUtils.js
   const generateToken = (payload) => {
       return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
   };
   // Remove generateRefreshToken and verifyRefreshToken
   ```

2. **Frontend Rollback:**
   - Revert api.ts interceptor to simple 401 handler
   - Remove refreshToken handling from AuthContext
   - Remove tokenUtils.ts

3. **Restart both servers**

## Performance Impact

- **Negligible** - Refresh happens at most once per 7 days
- **Network overhead** - One extra request only on token expiration
- **Memory** - ~100 bytes per stored refresh token
- **Battery** - No background processing, only on-demand refresh

## Security Notes

- Refresh tokens are stored in AsyncStorage (encrypted on device)
- Tokens are not stored in logs (only "..." shown)
- HTTPS required in production
- Consider adding refresh token rotation for enhanced security

---

**Next Steps:**
1. Test locally with short expiration times
2. Monitor logs for successful refresh
3. Deploy to staging
4. Monitor for 24 hours
5. Deploy to production
