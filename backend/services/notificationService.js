const admin = require("../config/firebase");
const { Farmer, Vaccination, Livestock, Notification } = require("../models");
const axios = require("axios");

async function sendPushNotification(token, title, body, data = {}, farmerId = null) {
  if (!token) {
    console.log("No token provided, skipping notification");
    return;
  }

  const message = {
    token,
    notification: {
      title,
      body,
    },
    data: data,
    android: {
      priority: 'high',
      ttl: 86400000, // 24 hours - keep notification alive
      notification: {
        channelId: data.type === 'weather_alert' ? 'weather-alerts' : 'default',
        priority: 'max',
        visibility: 'public', // Show full content on lock screen/AOD
        defaultSound: true,
        defaultVibrateTimings: true,
        defaultLightSettings: true,
        sticky: true, // Persistent notification - stays on AOD
        tag: data.type === 'weather_alert' ? 'weather_alert_latest' : undefined,
        notificationCount: 1,
        color: '#FF9800', // Orange color for weather alerts (shows as accent on AOD)
        icon: 'notification_icon', // Default notification icon
      },
    },
    apns: {
      payload: {
        aps: {
          alert: {
            title,
            body,
          },
          sound: 'default',
          badge: 1,
          'interruption-level': 'time-sensitive',
        },
      },
    },
  };

  try {
    const response = await admin.messaging().send(message);
    console.log("Notification sent:", response);
    
    // Save notification to database for history
    if (farmerId) {
      try {
        await Notification.create({
          farmerId,
          type: data.type === 'weather_alert' ? 'Weather' : 
                data.type === 'vaccination_reminder' ? 'Vaccination' : 
                data.type === 'disease_alert' ? 'Disease' : 'General',
          title,
          body,
          data,
          isRead: false
        });
        console.log(`Notification saved to history for farmer ${farmerId}`);
      } catch (dbError) {
        console.error("Error saving notification to database:", dbError.message);
        // Don't fail the notification send if DB save fails
      }
    }
    
    return response;
  } catch (error) {
    console.error("Error sending notification:", error.message);
    // If token is invalid, remove it from database
    if (error.code === 'messaging/invalid-registration-token' || 
        error.code === 'messaging/registration-token-not-registered' ||
        error.message.includes('Requested entity was not found')) {
      console.log("Invalid token detected, removing from database");
      if (farmerId) {
        try {
          await Farmer.update(
            { deviceToken: null },
            { where: { id: farmerId } }
          );
          console.log(`Removed invalid token for farmer ${farmerId}`);
        } catch (dbError) {
          console.error("Error removing invalid token:", dbError.message);
        }
      }
    }
    throw error;
  }
}

// Send notification to multiple devices
async function sendBulkNotifications(tokens, title, body, data = {}) {
  if (!tokens || tokens.length === 0) {
    console.log("No tokens provided for bulk notification");
    return;
  }

  const message = {
    tokens: tokens.filter(t => t), // Remove null/undefined
    notification: {
      title,
      body,
    },
    data: data,
  };

  try {
    const response = await admin.messaging().sendEachForMulticast(message);
    console.log(`Bulk notification sent: ${response.successCount} success, ${response.failureCount} failed`);
    return response;
  } catch (error) {
    console.error("Error sending bulk notification:", error.message);
    throw error;
  }
}

// Check weather conditions and send alerts
async function checkWeatherAlerts() {
  try {
    console.log("[CRON] Checking weather alerts...");
    
    // Get all farmers with device tokens
    const farmers = await Farmer.findAll({
      where: {
        deviceToken: { [require('sequelize').Op.ne]: null },
        location: { [require('sequelize').Op.ne]: null }
      }
    });

    if (farmers.length === 0) {
      console.log("No farmers with device tokens and location found");
      return;
    }

    const forceTestAlert = process.env.FORCE_WEATHER_ALERT === 'true';

    for (const farmer of farmers) {
      try {
        // Fetch weather for farmer's location
        const weatherResponse = await axios.get(
          `http://api.openweathermap.org/data/2.5/weather?q=${farmer.location}&appid=${process.env.WEATHER_API_KEY}&units=metric`,
          { timeout: 10000 } // 10 second timeout
        );

        const weather = weatherResponse.data;
        const temp = weather.main.temp;
        const condition = weather.weather[0].main;
        const description = weather.weather[0].description;

        let alertTitle = null;
        let alertBody = null;

        // Check for extreme heat (>38°C)
        if (temp > 38) {
          alertTitle = "🌡️ Extreme Heat Alert";
          alertBody = `Temperature: ${temp}°C. Ensure livestock have shade and plenty of water. Monitor for heat stress.`;
        }
        // Check for extreme cold (<5°C)
        else if (temp < 5) {
          alertTitle = "❄️ Cold Weather Alert";
          alertBody = `Temperature: ${temp}°C. Provide shelter and extra feed for livestock. Check water sources for freezing.`;
        }
        // Check for heavy rain/storms
        else if (condition === "Rain" || condition === "Thunderstorm") {
          alertTitle = "🌧️ Weather Alert";
          alertBody = `${description}. Secure livestock in shelters. Check for flooding in low areas.`;
        }

        // Force alert in test mode
        if (forceTestAlert && !alertTitle) {
          alertTitle = "🧪 Test Weather Alert";
          alertBody = `Test notification for ${farmer.location}. Temp: ${temp}°C, ${description}.`;
        }

        // Send alert if conditions warrant
        if (alertTitle && alertBody) {
          await sendPushNotification(
            farmer.deviceToken,
            alertTitle,
            alertBody,
            { type: "weather_alert", location: farmer.location },
            farmer.id
          );
          console.log(`Weather alert sent to ${farmer.name} (${farmer.location})`);
        } else {
          console.log(`No weather alert for ${farmer.name} (${farmer.location}) - Temp: ${temp}°C, Condition: ${condition}`);
        }
      } catch (error) {
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
          console.error(`Network error checking weather for ${farmer.name}: Unable to reach weather API`);
        } else if (error.response) {
          console.error(`Weather API error for ${farmer.name}: ${error.response.status} - ${error.response.statusText}`);
        } else {
          console.error(`Error checking weather for ${farmer.name}:`, error.message);
        }
      }
    }

    console.log("[CRON] Weather alert check completed");
  } catch (error) {
    console.error("Error in weather alert check:", error.message);
  }
}

// Check upcoming vaccinations and send reminders
async function checkVaccinationReminders() {
  try {
    console.log("[CRON] Checking vaccination reminders...");

    const { Op } = require('sequelize');
    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);

    // Find vaccinations due in the next 3 days
    const upcomingVaccinations = await Vaccination.findAll({
      where: {
        nextDueDate: {
          [Op.between]: [today, threeDaysFromNow]
        }
      },
      include: [
        {
          model: Livestock,
          attributes: ['id', 'name', 'farmerId']
        }
      ]
    });

    if (upcomingVaccinations.length === 0) {
      console.log("No upcoming vaccinations found");
      return;
    }

    console.log(`Found ${upcomingVaccinations.length} upcoming vaccinations`);

    // Group by farmer
    const farmerVaccinations = {};
    for (const vaccination of upcomingVaccinations) {
      const farmerId = vaccination.Livestock.farmerId;
      if (!farmerVaccinations[farmerId]) {
        farmerVaccinations[farmerId] = [];
      }
      farmerVaccinations[farmerId].push(vaccination);
    }

    // Send reminders to each farmer
    for (const [farmerId, vaccinations] of Object.entries(farmerVaccinations)) {
      const farmer = await Farmer.findByPk(farmerId);
      
      if (!farmer || !farmer.deviceToken) {
        console.log(`Farmer ${farmerId} has no device token, skipping`);
        continue;
      }

      const count = vaccinations.length;
      const firstVaccine = vaccinations[0];
      const daysUntil = Math.ceil((new Date(firstVaccine.nextDueDate) - today) / (1000 * 60 * 60 * 24));

      let title = "💉 Vaccination Reminder";
      let body = "";

      if (count === 1) {
        body = `${firstVaccine.Livestock.name} needs ${firstVaccine.vaccineName} in ${daysUntil} day(s).`;
      } else {
        body = `You have ${count} vaccinations due in the next 3 days. Check your schedule.`;
      }

      await sendPushNotification(
        farmer.deviceToken,
        title,
        body,
        { type: "vaccination_reminder", count: count.toString() },
        farmer.id
      );

      console.log(`Vaccination reminder sent to ${farmer.name} (${count} upcoming)`);
    }

    console.log("[CRON] Vaccination reminder check completed");
  } catch (error) {
    console.error("Error in vaccination reminder check:", error.message);
  }
}

module.exports = { 
  sendPushNotification, 
  sendBulkNotifications,
  checkWeatherAlerts,
  checkVaccinationReminders
};
