# 🔔 Always On Display (AOD) Notifications Setup

## ✅ Changes Made

### Frontend Updates (React Native App):
1. **Notification Handler** - Added AOD support:
   - `shouldShowAlert: true` - Shows on lock screen
   - `priority: MAX` - Ensures visibility on AOD
   - `shouldSetBadge: true` - Shows notification count

2. **Android Notification Channels**:
   - **weather-alerts** channel (NEW):
     - `importance: MAX` - Highest priority
     - `lockscreenVisibility: PUBLIC` - Visible on lock screen
     - `bypassDnd: true` - Shows even in Do Not Disturb mode
     - `enableVibrate: true` - Vibrates phone
     - `enableLights: true` - LED notification light
   
   - **default** channel (Updated):
     - `importance: HIGH`
     - `lockscreenVisibility: PUBLIC`

### Backend Updates:
1. **FCM Message Format** - Added Android-specific settings:
   - `priority: 'high'` - High delivery priority
   - `channelId: 'weather-alerts'` - Uses weather channel
   - `priority: 'max'` - Maximum notification priority
   - `visibility: 'public'` - Shows full notification on lock screen
   - Sound, vibration, and LED settings enabled

---

## 📱 Required Steps

### 1. **Rebuild the App** (MANDATORY)
The app MUST be rebuilt to include the new notification configuration:

```bash
cd /Users/sarvadhisolution/Documents/farmer/frontend/my-app

# Option A: Build with EAS (Recommended)
eas build --platform android --profile preview

# Option B: Local build
npx expo prebuild --clean
npx expo run:android
```

### 2. **Uninstall Old App**
```bash
# On your phone:
Settings → Apps → FarmCare AI → Uninstall

# Or via ADB:
adb uninstall com.farmcare.ai
```

### 3. **Install New APK**
- Download new APK from EAS build
- Or install via USB if built locally

### 4. **Grant Permissions**
When you open the app:
1. Allow notification permissions
2. Login to dashboard
3. The app will create new notification channels

---

## 🧪 Test Notification on AOD

### After rebuilding and installing:

1. **Lock your phone** (press power button)
2. **Run this command**:
```bash
cd /Users/sarvadhisolution/Documents/farmer/backend

node -e "
const { checkWeatherAlerts } = require('./services/notificationService');
checkWeatherAlerts().then(() => process.exit(0));
"
```

3. **Check your lock screen within 5 seconds**
   - Should see notification on AOD
   - Should vibrate
   - LED light should flash (if your phone has one)

---

## 📋 Android Phone Settings (After App Install)

### 1. Enable Lock Screen Notifications:
```
Settings → Lock screen → Notifications
- Show notifications: ON
- Show sensitive content: ON (to see full message)
```

### 2. Notification Settings for FarmCare AI:
```
Settings → Apps → FarmCare AI → Notifications
- Allow notifications: ON
- Weather Alerts channel: ON (new!)
  - Importance: Urgent/High
  - Sound: ON
  - Vibration: ON
  - Pop on screen: ON
  - Override Do Not Disturb: ON
```

### 3. Battery Optimization:
```
Settings → Battery → Battery Optimization
- Find FarmCare AI
- Select "Don't optimize" or "Unrestricted"
```

### 4. Always On Display Settings:
```
Settings → Display → Lock screen → Always show time and info
- Make sure AOD is enabled
- Notification style: Icons or Detailed (choose Detailed to see full notifications)
```

---

## 🔄 Current Notification Schedule

- **Frequency**: Every 1 minute (TEST MODE)
- **Alert Types**:
  - 🧪 Test alerts (current - FORCE_WEATHER_ALERT=true)
  - 🌡️ Extreme heat (>38°C)
  - ❄️ Extreme cold (<5°C)
  - 🌧️ Heavy rain/storms

---

## 🎯 Expected Behavior

### When notification arrives:
1. **Phone locked/AOD active**:
   - Notification appears on Always On Display
   - LED light flashes (if available)
   - Phone vibrates
   - Notification stays visible on lock screen

2. **Phone unlocked**:
   - Heads-up notification drops down from top
   - Sound plays
   - Shows in notification drawer

3. **Do Not Disturb mode**:
   - Weather alerts will STILL show (bypassDnd: true)

---

## 🐛 Troubleshooting

### "Still not showing on AOD"

**Most common issues:**

1. **Old app version** - Must rebuild and reinstall
2. **AOD disabled** - Check Display → Always On Display settings
3. **Lock screen notifications off** - Check Lock screen settings
4. **Notification channel blocked** - Uninstall app, reinstall, grant permissions again
5. **Phone doesn't support AOD** - Some Android phones don't have AOD feature

### Check if your phone supports AOD:
```
Settings → Display → Lock screen → Look for "Always show time and info"
If not there, your phone may not support AOD
```

### Alternative: Use "Lift to wake" or "Tap to show"
If AOD not supported:
```
Settings → Display → Lock screen
- Lift to wake: ON
- Double tap to wake: ON
```

---

## ✅ Verification Checklist

- [ ] App rebuilt with new notification settings
- [ ] Old app uninstalled
- [ ] New app installed and logged in
- [ ] Notification permissions granted
- [ ] Lock screen notifications enabled
- [ ] AOD enabled (or lift/tap to wake)
- [ ] Phone locked and test notification sent
- [ ] Notification visible on lock screen/AOD
- [ ] Notification vibrates phone
- [ ] LED light flashes (if phone has LED)

---

## 🔧 After Testing - Disable Test Mode

Once confirmed working, reduce notification frequency:

### 1. Change schedule (backend/scheduler.js):
```javascript
// Line 9 - Change from every minute to every 6 hours:
cron.schedule('0 */6 * * *', async () => {
```

### 2. Disable forced alerts (backend/.env):
```bash
FORCE_WEATHER_ALERT=false
```

### 3. Restart server:
```bash
# Nodemon will auto-restart, or manually:
pm2 restart all
# or
ctrl+C and restart server.js
```

---

## 🆘 Quick Commands

### Send test notification:
```bash
cd /Users/sarvadhisolution/Documents/farmer/backend
node -e "require('./services/notificationService').checkWeatherAlerts().then(()=>process.exit(0));"
```

### Check recent notifications:
```bash
cd /Users/sarvadhisolution/Documents/farmer/backend
node -e "
const {Notification}=require('./models');
Notification.findAll({where:{farmerId:12},order:[['createdAt','DESC']],limit:5})
.then(n=>n.forEach(x=>console.log(x.createdAt,x.title)))
.then(()=>process.exit(0));
"
```

### View Android logs (USB connected):
```bash
adb logcat | grep -E "(Notification|FCM|Weather)"
```

---

## 📊 Summary

**Backend**: ✅ Ready (high priority notifications configured)
**Frontend**: ⚠️ Needs rebuild (new notification channels + AOD settings)
**Next Step**: **Rebuild and reinstall the app!**
