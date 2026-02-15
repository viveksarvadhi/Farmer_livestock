# 🔧 Weather Notification Troubleshooting Guide

## ✅ Backend Status (CONFIRMED WORKING)
- Weather alerts are being sent every 1 minute (test mode)
- Last 10 notifications sent between 18:04-18:12 PM
- Notifications saved to database successfully
- FCM push notifications delivered to device

## 📱 Phone-Side Issues (MOST LIKELY CAUSE)

### **Immediate Fixes to Try:**

### 1. **Check App State** (Most Common Issue)
```
❌ Problem: Notification listeners only run when app is open/dashboard loaded
✅ Solution: 
   - Open FarmCare AI app
   - Login with vivekghori000@gmail.com
   - Navigate to Dashboard tab
   - Keep app in background (don't force close)
   - Wait 1 minute for next notification
```

### 2. **Android Notification Settings**
```bash
Phone Settings → Apps → FarmCare AI → Notifications
- Ensure "Allow Notifications" is ON
- Notification Importance: Set to "High" or "Urgent"
- Check "Default" channel is enabled
- Sound and vibration: ON
```

### 3. **Do Not Disturb / Silent Mode**
```
- Check if phone is in DND mode (especially 18:00-19:00)
- Volume settings: Notification volume should be UP
- Allow notifications to break through DND
```

### 4. **Battery Optimization**
```bash
Settings → Battery → Battery Optimization
- Find "FarmCare AI"
- Set to "Don't optimize" or "Unrestricted"
```

### 5. **Rebuild & Reinstall App** (If above fails)
```bash
cd /Users/sarvadhisolution/Documents/farmer/frontend/my-app

# Clean build
rm -rf android/app/build
npx expo prebuild --clean

# Build new APK
eas build --platform android --profile preview

# Or run locally
npx expo run:android
```

---

## 🧪 Test Notification Manually

### Quick Test Command (Run in terminal):
```bash
cd /Users/sarvadhisolution/Documents/farmer/backend

node -e "
const { checkWeatherAlerts } = require('./services/notificationService');
(async () => {
  console.log('🔔 Sending test notification...');
  await checkWeatherAlerts();
  console.log('✅ Done! Check your phone in 5 seconds');
  process.exit(0);
})();
"
```

**Expected Result:**
- Within 5-10 seconds, you should see notification on phone
- If you don't see it, problem is on phone side

---

## 🔍 Debug Steps

### Check if Notification Permission Granted:
1. Open FarmCare AI app
2. Go to Dashboard
3. Check console logs (React Native debugger or adb logcat)
4. Look for: `"Device token registered successfully"`

### View Android Logs:
```bash
# Connect phone via USB, enable USB debugging
adb logcat | grep -E "(Notification|FCM|FarmCare)"
```

---

## 📊 Current Configuration

**Your Account:**
- Farmer ID: 12
- Name: vivek ghori
- Email: vivekghori000@gmail.com
- Location: Surat, India
- Device Token: ✅ Registered (dfbEqbuKRR-2aNf...)

**Alert Settings:**
- Schedule: Every 1 minute (TEST MODE)
- Force Test Alert: ENABLED
- Weather API: Working (30.99°C, smoke conditions)

**Notification Types Being Sent:**
- 🧪 Test Weather Alert (current)
- 🌡️ Extreme Heat Alert (>38°C)
- ❄️ Cold Weather Alert (<5°C)
- 🌧️ Rain/Storm Alert

---

## 🎯 Most Likely Solution

**90% of notification issues are fixed by:**

1. **Kill and reopen the app**
2. **Login to dashboard**
3. **Check notification permissions are enabled**
4. **Wait 1 minute**

If still not working, the APK might be outdated. Rebuild and reinstall the app.

---

## 🔄 Change Notification Frequency

### To reduce spam (after testing):
Edit `backend/scheduler.js` line 9:
```javascript
// Change from:
cron.schedule('* * * * *', async () => {  // Every minute

// To:
cron.schedule('0 */6 * * *', async () => {  // Every 6 hours
```

### Disable test mode:
Edit `backend/.env`:
```bash
# Change from:
FORCE_WEATHER_ALERT=true

# To:
FORCE_WEATHER_ALERT=false  # Only send when weather is extreme
```

---

## ✅ Verification Checklist

- [ ] App is installed and running
- [ ] Logged in as vivekghori000@gmail.com
- [ ] Notification permission granted
- [ ] Notification sound/vibration enabled
- [ ] Battery optimization disabled for app
- [ ] Phone not in DND mode
- [ ] Wait 1 minute for next scheduled notification
- [ ] Check notification drawer (swipe down from top)

---

## 🆘 Still Not Working?

**Contact points:**
1. Check notification history in app (if implemented)
2. Check database - notifications are being logged
3. FCM token might be invalid - try re-registering:
   - Logout
   - Clear app data/cache
   - Login again
   - New token will be generated

**Last resort:**
```bash
# Completely rebuild app from scratch
cd frontend/my-app
rm -rf node_modules android ios .expo
npm install
npx expo prebuild
eas build --platform android --profile preview
```
