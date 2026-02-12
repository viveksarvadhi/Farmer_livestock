# 🔔 Firebase Push Notifications - Testing Guide

## Weather-Based Alerts & Vaccination Reminders

---

## ✅ Implementation Complete

### Backend Features:
1. ✅ Device token storage in Farmer model
2. ✅ Token registration endpoint `/api/farmer/register-token`
3. ✅ Weather alert system (checks every 6 hours)
4. ✅ Vaccination reminder system (checks daily at 9 AM)
5. ✅ Scheduled jobs using node-cron
6. ✅ Manual test endpoints for debugging

### Frontend Features:
1. ✅ Device token registration on dashboard load
2. ✅ Notification permission handling
3. ✅ Foreground notification display
4. ✅ Notification tap handling with navigation
5. ✅ Android notification channel configuration

---

## 🧪 TESTING STEPS (Before Build)

### Step 1: Verify Backend Configuration

1. **Check Firebase Service Account:**
   ```bash
   ls backend/firebaseServiceAccount.json
   ```
   ✅ File should exist (downloaded from Firebase console)

2. **Check Environment Variables:**
   ```bash
   cat backend/.env
   ```
   Required:
   ```
   WEATHER_API_KEY=your_openweathermap_key
   ```
   Get free key: https://openweathermap.org/api

3. **Test Backend Connection:**
   ```bash
   cd backend
   npm run dev
   ```
   Should see:
   ```
   ✅ Database synced successfully
   ✅ Server running on port 5000
   ✅ [SCHEDULER] Scheduled jobs initialized
   ```

### Step 2: Test Notification Service Manually

**Test Weather Alerts:**
```bash
curl -X POST http://localhost:5000/api/test/trigger-weather-alerts
```

**Test Vaccination Reminders:**
```bash
curl -X POST http://localhost:5000/api/test/trigger-vaccination-reminders
```

Check backend logs for:
- ✅ No errors
- ✅ "Found X farmers with device tokens"
- ✅ Weather API calls successful
- ✅ Notifications sent (or skipped if no conditions met)

### Step 3: Check Database Schema

```bash
# Connect to PostgreSQL
psql -U your_user -d livestock_db

# Verify deviceToken column exists
\d "Farmers"

# Should see deviceToken field
```

### Step 4: Test Token Registration Endpoint

```bash
# Login first to get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"farmer@test.com","password":"password123"}'

# Use returned token
curl -X POST http://localhost:5000/api/farmer/register-token \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"token":"test_device_token_123"}'
```

Expected: `{"success":true,"message":"Device token registered successfully"}`

---

## 📱 TESTING WITH REAL DEVICE

### Prerequisites:
1. ✅ Physical Android device (not emulator)
2. ✅ google-services.json in `frontend/my-app/`
3. ✅ Package name matches: `com.farmcare.ai`
4. ✅ Backend running and accessible from device

### Build Development Client:

```bash
cd frontend/my-app

# Install EAS CLI if not installed
npm install -g eas-cli

# Login to Expo
eas login

# Build development client
eas build --profile development --platform android

# OR build locally (faster for testing)
npx expo run:android
```

### Testing Flow:

1. **Install and Launch App**
   - Allow notification permission when prompted
   - Login with farmer account
   - Dashboard should load

2. **Verify Token Registration**
   - Check backend logs: "Device token registered for farmer X"
   - Check database:
     ```sql
     SELECT id, name, deviceToken FROM "Farmers" WHERE deviceToken IS NOT NULL;
     ```

3. **Test Weather Alerts**
   - Set farmer location in database to a city with extreme weather
   - Trigger manually:
     ```bash
     curl -X POST http://YOUR_IP:5000/api/test/trigger-weather-alerts
     ```
   - Should receive notification on device

4. **Test Vaccination Reminders**
   - Add a vaccination with nextDueDate in the next 3 days
   - Trigger manually:
     ```bash
     curl -X POST http://YOUR_IP:5000/api/test/trigger-vaccination-reminders
     ```
   - Should receive notification on device

5. **Test Notification Tap**
   - Tap vaccination reminder notification
   - Should navigate to vaccination screen
   - Check logs: "Notification tapped, data: {type: 'vaccination_reminder'}"

---

## 🎯 WEATHER ALERT CONDITIONS

The system checks for:

| Condition | Threshold | Alert Message |
|-----------|-----------|---------------|
| **Extreme Heat** | > 38°C | Ensure livestock have shade and water |
| **Extreme Cold** | < 5°C | Provide shelter and extra feed |
| **Heavy Rain** | Rain/Thunderstorm | Secure livestock in shelters |

### Test Different Weather Scenarios:

1. Update farmer location in database:
   ```sql
   UPDATE "Farmers" SET location = 'Dubai' WHERE id = 1;  -- Hot weather
   UPDATE "Farmers" SET location = 'Reykjavik' WHERE id = 1;  -- Cold weather
   UPDATE "Farmers" SET location = 'Mumbai' WHERE id = 1;  -- Rain (monsoon season)
   ```

2. Trigger weather check:
   ```bash
   curl -X POST http://localhost:5000/api/test/trigger-weather-alerts
   ```

---

## 📅 VACCINATION REMINDER LOGIC

Sends notifications for vaccinations due in **next 3 days**.

### Test Setup:

1. **Create test vaccination:**
   ```sql
   INSERT INTO "Vaccinations" (
     "livestockId", 
     "vaccineName", 
     "vaccinationDate", 
     "nextDueDate",
     "createdAt",
     "updatedAt"
   ) VALUES (
     1,
     'FMD Vaccine',
     CURRENT_DATE - INTERVAL '6 months',
     CURRENT_DATE + INTERVAL '2 days',  -- Due in 2 days
     NOW(),
     NOW()
   );
   ```

2. **Trigger reminder check:**
   ```bash
   curl -X POST http://localhost:5000/api/test/trigger-vaccination-reminders
   ```

3. **Expected notification:**
   ```
   Title: 💉 Vaccination Reminder
   Body: [Animal Name] needs FMD Vaccine in 2 day(s).
   ```

---

## 🕐 SCHEDULER TESTING

Schedulers run automatically:
- **Weather Alerts:** Every 6 hours (00:00, 06:00, 12:00, 18:00)
- **Vaccination Reminders:** Daily at 9:00 AM

### Verify Schedulers:

1. Check logs after server start:
   ```
   [SCHEDULER] Scheduled jobs initialized:
     - Weather alerts: Every 6 hours
     - Vaccination reminders: Daily at 9:00 AM
   ```

2. **In development mode**, initial checks run 5 seconds after start

3. **To test specific times**, modify scheduler.js:
   ```javascript
   // Test every minute
   cron.schedule('* * * * *', async () => {
     await checkWeatherAlerts();
   });
   ```

---

## 🐛 DEBUGGING TIPS

### No Notifications Received?

1. **Check device token:**
   ```javascript
   // In dashboard.tsx, look for console log:
   console.log('Device Push Token:', token);
   ```

2. **Verify token in database:**
   ```sql
   SELECT deviceToken FROM "Farmers" WHERE id = YOUR_ID;
   ```

3. **Check Firebase logs:**
   - Backend logs should show: "Notification sent: projects/..."
   - If error: "Invalid registration token" → token expired, re-register

4. **Verify notification permissions:**
   - Android: Settings → Apps → FarmCare AI → Notifications
   - Should be enabled

5. **Check notification channel (Android):**
   - Settings → Apps → FarmCare AI → Notifications → Default
   - Importance should be "High" or "Urgent"

### Backend Errors?

1. **Weather API errors:**
   ```
   Error: Request failed with status code 401
   → Check WEATHER_API_KEY in .env
   ```

2. **Firebase errors:**
   ```
   Error: Could not load the default credentials
   → Check firebaseServiceAccount.json path
   ```

3. **Database errors:**
   ```
   column "deviceToken" does not exist
   → Run: npm run dev (sync with alter: true)
   ```

---

## 📊 MONITORING

### Check Notification History:

**Backend Logs:**
```bash
cd backend
npm run dev

# Watch for:
# [CRON] Checking weather alerts...
# [CRON] Found X upcoming vaccinations
# Notification sent to [Farmer Name]
```

**Database Queries:**
```sql
-- Farmers with registered tokens
SELECT id, name, location, deviceToken IS NOT NULL as has_token 
FROM "Farmers";

-- Upcoming vaccinations
SELECT v.*, l.name as livestock_name, l."farmerId"
FROM "Vaccinations" v
JOIN "Livestocks" l ON v."livestockId" = l.id
WHERE v."nextDueDate" BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '3 days';
```

---

## ✅ FINAL CHECKLIST

Before production build:

- [ ] Firebase service account configured
- [ ] google-services.json added to app
- [ ] Weather API key in .env
- [ ] Device token registration working
- [ ] Manual weather alert test successful
- [ ] Manual vaccination reminder test successful
- [ ] Notification tap navigation working
- [ ] Schedulers initialized on server start
- [ ] Database deviceToken column exists
- [ ] No errors in backend logs
- [ ] Notifications received on real device

---

## 🚀 PRODUCTION DEPLOYMENT

### Environment Variables:
```bash
NODE_ENV=production
WEATHER_API_KEY=your_key
PORT=5000
```

### Scheduler Behavior:
- Remove dev-mode instant checks in scheduler.js
- Schedulers will run on defined cron schedule only

### Monitoring:
- Set up logging service (e.g., Winston, Loggly)
- Monitor notification success/failure rates
- Track invalid tokens and clean up database

---

## 📞 NOTIFICATION TYPES & DATA

### Weather Alert:
```json
{
  "type": "weather_alert",
  "location": "Mumbai"
}
```

### Vaccination Reminder:
```json
{
  "type": "vaccination_reminder",
  "count": "2"
}
```

### Frontend Handling:
```typescript
if (data.type === 'vaccination_reminder') {
  router.push('/(app)/health/vaccination');
} else if (data.type === 'weather_alert') {
  // Stay on dashboard or show alert
}
```

---

## 🎉 SUCCESS INDICATORS

✅ Device receives test notification after login
✅ Weather alerts sent when extreme conditions detected
✅ Vaccination reminders sent 3 days before due date
✅ Tapping notification navigates to correct screen
✅ Backend logs show successful cron job execution
✅ No errors in console or backend logs

---

**Need Help?**
- Check backend logs for detailed error messages
- Use manual test endpoints to isolate issues
- Verify all prerequisites are met
- Test with simplified data first (single farmer, single vaccination)
