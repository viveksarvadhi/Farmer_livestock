const express = require("express");
const router = express.Router();
const { sendPushNotification, checkWeatherAlerts, checkVaccinationReminders } = require("../services/notificationService");

router.post("/send-test", async (req, res) => {
  const { token } = req.body;

  await sendPushNotification(
    token,
    "Test Notification 🚀",
    "Firebase is working correctly!"
  );

  res.json({ success: true });
});

// Manual trigger for weather alerts
router.post("/trigger-weather-alerts", async (req, res) => {
  try {
    await checkWeatherAlerts();
    res.json({ success: true, message: "Weather alerts check triggered" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Manual trigger for vaccination reminders
router.post("/trigger-vaccination-reminders", async (req, res) => {
  try {
    await checkVaccinationReminders();
    res.json({ success: true, message: "Vaccination reminders check triggered" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
