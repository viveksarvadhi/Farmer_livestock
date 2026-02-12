const cron = require('node-cron');
const { checkWeatherAlerts, checkVaccinationReminders } = require('./services/notificationService');

// Initialize scheduled notification jobs
function initScheduledJobs() {
    console.log('[SCHEDULER] Initializing scheduled notification jobs...');

    // Weather alerts: Run every minute (FOR TESTING - change back to '0 */6 * * *' in production)
    cron.schedule('* * * * *', async () => {
        console.log('[SCHEDULER] Running weather alert check...');
        await checkWeatherAlerts();
    }, {
        scheduled: true,
        timezone: "Asia/Kolkata" // Adjust to your timezone
    });

    // Vaccination reminders: Run daily at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
        console.log('[SCHEDULER] Running vaccination reminder check...');
        await checkVaccinationReminders();
    }, {
        scheduled: true,
        timezone: "Asia/Kolkata"
    });

    console.log('[SCHEDULER] Scheduled jobs initialized:');
    console.log('  - Weather alerts: Every minute (TESTING MODE)');
    console.log('  - Vaccination reminders: Daily at 9:00 AM');

    // Run checks immediately on startup for testing (optional - remove in production)
    if (process.env.NODE_ENV !== 'production') {
        console.log('[SCHEDULER] Running initial checks (dev mode)...');
        setTimeout(async () => {
            await checkWeatherAlerts();
            await checkVaccinationReminders();
        }, 5000); // Wait 5 seconds after server starts
    }
}

module.exports = { initScheduledJobs };
