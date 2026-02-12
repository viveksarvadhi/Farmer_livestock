# 📱 Firebase Push Notification System - Architecture Flow

## SYSTEM OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FARMCARE AI                                  │
│              Weather Alerts + Vaccination Reminders                  │
└─────────────────────────────────────────────────────────────────────┘

                              ┌───────────────┐
                              │   Firebase    │
                              │      FCM      │
                              └───────┬───────┘
                                      │
                ┌─────────────────────┼─────────────────────┐
                │                     │                     │
                ▼                     ▼                     ▼
        ┌───────────────┐    ┌───────────────┐    ┌───────────────┐
        │  Farmer 1     │    │  Farmer 2     │    │  Farmer N     │
        │  (Android)    │    │  (Android)    │    │  (Android)    │
        └───────────────┘    └───────────────┘    └───────────────┘
```

---

## 1. DEVICE REGISTRATION FLOW

```
┌──────────────┐
│ Farmer Opens │
│   App        │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│ Login/Dashboard  │ ← User authenticates
└──────┬───────────┘
       │
       ▼
┌─────────────────────────┐
│ Request Notification    │
│ Permission              │
└──────┬──────────────────┘
       │
       │ ✅ Granted
       ▼
┌─────────────────────────┐
│ Get Device Push Token   │ ← Expo Notifications API
│ (Firebase FCM Token)    │
└──────┬──────────────────┘
       │
       │ Token: "ExponentPushToken[...]"
       ▼
┌─────────────────────────┐
│ POST /api/farmer/       │
│ register-token          │
│ { token: "..." }        │
└──────┬──────────────────┘
       │
       ▼
┌─────────────────────────┐
│ Save to Database        │
│ UPDATE Farmers          │
│ SET deviceToken = ...   │
└─────────────────────────┘
       │
       ✅ Ready to receive notifications!
```

---

## 2. WEATHER ALERT FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                    WEATHER ALERT SYSTEM                          │
└─────────────────────────────────────────────────────────────────┘

    ⏰ Cron Job (Every 6 hours: 00:00, 06:00, 12:00, 18:00)
             │
             ▼
    ┌────────────────────┐
    │ checkWeatherAlerts()│
    └────────┬────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Query Database:                │
    │ SELECT * FROM Farmers          │
    │ WHERE deviceToken IS NOT NULL  │
    │   AND location IS NOT NULL     │
    └────────┬───────────────────────┘
             │
             │ Found 5 farmers
             ▼
    ┌────────────────────────────────┐
    │ For Each Farmer:               │
    │                                │
    │  1. Get location (e.g. Mumbai) │
    │  2. Call OpenWeather API       │
    │     GET /weather?q=Mumbai      │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Weather Data Received:         │
    │ {                              │
    │   temp: 42°C,                  │
    │   condition: "Clear",          │
    │   description: "clear sky"     │
    │ }                              │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Check Alert Conditions:        │
    │                                │
    │ • temp > 38°C  → Heat Alert    │
    │ • temp < 5°C   → Cold Alert    │
    │ • Rain/Storm   → Weather Alert │
    └────────┬───────────────────────┘
             │
             │ ⚠️ Alert Needed!
             ▼
    ┌────────────────────────────────┐
    │ Send FCM Notification:         │
    │                                │
    │ admin.messaging().send({       │
    │   token: farmer.deviceToken,   │
    │   notification: {              │
    │     title: "🌡️ Extreme Heat"   │
    │     body: "Temp: 42°C..."      │
    │   },                           │
    │   data: {                      │
    │     type: "weather_alert"      │
    │   }                            │
    │ })                             │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │     📱 Notification Delivered   │
    │                                │
    │ Farmer's device receives       │
    │ push notification              │
    └────────────────────────────────┘
```

---

## 3. VACCINATION REMINDER FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                VACCINATION REMINDER SYSTEM                       │
└─────────────────────────────────────────────────────────────────┘

    ⏰ Cron Job (Daily at 9:00 AM)
             │
             ▼
    ┌────────────────────────────────┐
    │ checkVaccinationReminders()    │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Query Database:                │
    │ SELECT * FROM Vaccinations v   │
    │ JOIN Livestocks l              │
    │ WHERE nextDueDate BETWEEN      │
    │   TODAY AND TODAY + 3 days     │
    └────────┬───────────────────────┘
             │
             │ Found 3 upcoming vaccinations
             ▼
    ┌────────────────────────────────┐
    │ Vaccination Records:           │
    │                                │
    │ 1. Cow "Lakshmi"               │
    │    Vaccine: FMD                │
    │    Due: Tomorrow               │
    │    Farmer ID: 1                │
    │                                │
    │ 2. Buffalo "Nandi"             │
    │    Vaccine: HS                 │
    │    Due: In 2 days              │
    │    Farmer ID: 1                │
    │                                │
    │ 3. Goat "Chutki"               │
    │    Vaccine: PPR                │
    │    Due: In 3 days              │
    │    Farmer ID: 2                │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Group by Farmer:               │
    │                                │
    │ Farmer 1 → 2 vaccinations      │
    │ Farmer 2 → 1 vaccination       │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ For Each Farmer:               │
    │                                │
    │ Get farmer.deviceToken         │
    │ Format notification message    │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Send FCM Notification:         │
    │                                │
    │ To Farmer 1:                   │
    │ "You have 2 vaccinations due   │
    │  in the next 3 days"           │
    │                                │
    │ To Farmer 2:                   │
    │ "Chutki needs PPR vaccine      │
    │  in 3 day(s)"                  │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │     📱 Notification Delivered   │
    │                                │
    │ Farmers receive reminders on   │
    │ their devices                  │
    └────────────────────────────────┘
```

---

## 4. NOTIFICATION HANDLING ON DEVICE

```
┌─────────────────────────────────────────────────────────────────┐
│                  MOBILE APP - NOTIFICATION FLOW                  │
└─────────────────────────────────────────────────────────────────┘

    📱 Device receives FCM notification
             │
             ▼
    ┌────────────────────────────────┐
    │ App State?                     │
    └────┬───────────────────┬───────┘
         │                   │
         │ Foreground        │ Background/Killed
         ▼                   ▼
    ┌─────────────┐    ┌─────────────────┐
    │ Show Alert  │    │ System Tray     │
    │ In-App      │    │ Notification    │
    └─────┬───────┘    └─────┬───────────┘
          │                   │
          │                   │ User taps
          ▼                   ▼
    ┌────────────────────────────────┐
    │ onNotificationTapped()         │
    │                                │
    │ Read data payload:             │
    │ { type: "vaccination_reminder"}│
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ Navigation Logic:              │
    │                                │
    │ if (type === 'vaccination')    │
    │   → Navigate to /vaccination   │
    │                                │
    │ if (type === 'weather_alert')  │
    │   → Stay on dashboard          │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ 🎯 User sees relevant screen    │
    └────────────────────────────────┘
```

---

## 5. BACKEND SCHEDULER ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                      NODE.JS BACKEND                             │
└─────────────────────────────────────────────────────────────────┘

    Server Starts
         │
         ▼
    ┌────────────────────────────────┐
    │ Database Sync                  │
    │ (Add deviceToken column)       │
    └────────┬───────────────────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │ initScheduledJobs()            │
    └────────┬───────────────────────┘
             │
             ├─────────────────────────────┐
             │                             │
             ▼                             ▼
    ┌──────────────────┐        ┌──────────────────┐
    │ Weather Alerts   │        │ Vaccination      │
    │ Cron Job         │        │ Reminders        │
    │                  │        │ Cron Job         │
    │ '0 */6 * * *'    │        │ '0 9 * * *'      │
    │ (Every 6 hours)  │        │ (Daily 9 AM)     │
    └────────┬─────────┘        └────────┬─────────┘
             │                           │
             │ Executes                  │ Executes
             ▼                           ▼
    ┌──────────────────┐        ┌──────────────────┐
    │ checkWeather     │        │ checkVaccination │
    │ Alerts()         │        │ Reminders()      │
    └────────┬─────────┘        └────────┬─────────┘
             │                           │
             ├───────────────────────────┤
             │                           │
             ▼                           ▼
    ┌─────────────────────────────────────────────┐
    │         Firebase Admin SDK                  │
    │         admin.messaging().send()            │
    └─────────────────┬───────────────────────────┘
                      │
                      ▼
    ┌─────────────────────────────────────────────┐
    │            Firebase FCM                     │
    │      (Google Cloud Infrastructure)          │
    └─────────────────┬───────────────────────────┘
                      │
                      ▼
    ┌─────────────────────────────────────────────┐
    │         Farmer's Mobile Devices             │
    └─────────────────────────────────────────────┘
```

---

## 6. DATABASE SCHEMA

```
┌─────────────────────────────────────────────────────────────────┐
│                         FARMERS TABLE                            │
└─────────────────────────────────────────────────────────────────┘

Farmers
├── id (Primary Key)
├── name
├── email
├── passwordHash
├── phone
├── location          ← Used for weather alerts
├── state
├── profilePhotoUrl
└── deviceToken       ← NEW! FCM token stored here

┌─────────────────────────────────────────────────────────────────┐
│                      VACCINATIONS TABLE                          │
└─────────────────────────────────────────────────────────────────┘

Vaccinations
├── id (Primary Key)
├── livestockId (Foreign Key)
├── vaccineName
├── vaccinationDate
└── nextDueDate       ← Used for reminders (TODAY + 3 days)

┌─────────────────────────────────────────────────────────────────┐
│                       LIVESTOCKS TABLE                           │
└─────────────────────────────────────────────────────────────────┘

Livestocks
├── id (Primary Key)
├── farmerId (Foreign Key)  ← Links to Farmers table
├── name
├── type
├── breed
└── healthStatus
```

---

## 7. API ENDPOINTS

```
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API ROUTES                          │
└─────────────────────────────────────────────────────────────────┘

📍 Device Registration
POST /api/farmer/register-token
Headers: Authorization: Bearer <JWT>
Body: { "token": "ExponentPushToken[...]" }
Response: { "success": true, "message": "Token registered" }

📍 Manual Weather Alert Trigger (Testing)
POST /api/test/trigger-weather-alerts
Response: { "success": true, "message": "Triggered" }

📍 Manual Vaccination Reminder Trigger (Testing)
POST /api/test/trigger-vaccination-reminders
Response: { "success": true, "message": "Triggered" }

📍 Test Notification (Basic FCM Test)
POST /api/test/send-test
Body: { "token": "..." }
Response: { "success": true }
```

---

## 8. TECHNOLOGY STACK

```
┌─────────────────────────────────────────────────────────────────┐
│                      TECHNOLOGY STACK                            │
└─────────────────────────────────────────────────────────────────┘

BACKEND
├── Node.js + Express
├── Firebase Admin SDK (13.6.1+)
├── node-cron (Scheduling)
├── Sequelize (ORM)
├── PostgreSQL (Database)
└── Axios (HTTP requests to Weather API)

FRONTEND
├── React Native + Expo
├── expo-notifications
├── Expo Router (Navigation)
└── AsyncStorage (Token persistence)

EXTERNAL SERVICES
├── Firebase Cloud Messaging (FCM)
├── OpenWeatherMap API
└── PostgreSQL Database
```

---

## 9. ERROR HANDLING & LOGGING

```
┌─────────────────────────────────────────────────────────────────┐
│                    ERROR HANDLING FLOW                           │
└─────────────────────────────────────────────────────────────────┘

    Notification Send Attempt
             │
             ▼
    ┌────────────────────────────────┐
    │ Try: admin.messaging().send()  │
    └────────┬───────────────────┬───┘
             │                   │
        ✅ Success          ❌ Error
             │                   │
             ▼                   ▼
    ┌─────────────┐    ┌──────────────────────┐
    │ Log Success │    │ Check Error Code:    │
    │ Return ID   │    │                      │
    └─────────────┘    │ • invalid-token      │
                       │   → Mark for removal │
                       │                      │
                       │ • network-error      │
                       │   → Retry later      │
                       │                      │
                       │ • permission-denied  │
                       │   → Check credentials│
                       └──────────────────────┘
                                │
                                ▼
                       ┌──────────────────────┐
                       │ Log Error Details    │
                       │ Continue Processing  │
                       │ (Don't crash)        │
                       └──────────────────────┘
```

---

## 10. TESTING WORKFLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                      TESTING WORKFLOW                            │
└─────────────────────────────────────────────────────────────────┘

PHASE 1: Backend Testing
├── ✅ Test module imports
├── ✅ Test database schema
├── ✅ Test API endpoints
└── ✅ Test manual triggers

PHASE 2: Integration Testing
├── ⏳ Start backend server
├── ⏳ Add firebase credentials
├── ⏳ Test token registration
└── ⏳ Test notification delivery

PHASE 3: Device Testing
├── ⏳ Build development client
├── ⏳ Install on Android device
├── ⏳ Test permission flow
└── ⏳ Test end-to-end notifications

PHASE 4: Production Deployment
├── ⏳ Remove dev-mode checks
├── ⏳ Set production env vars
├── ⏳ Monitor logs
└── ⏳ Track success rates
```

---

**📝 See detailed testing steps in: `NOTIFICATION_TESTING_GUIDE.md`**
**📋 See implementation summary in: `NOTIFICATION_IMPLEMENTATION_SUMMARY.md`**
