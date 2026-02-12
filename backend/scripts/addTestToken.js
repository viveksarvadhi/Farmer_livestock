require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Farmer, sequelize } = require('../models');
const { testConnection } = require('../config/database');

const addTestToken = async () => {
    try {
        await testConnection();
        console.log('Connected to database');

        // Get the first farmer
        const farmer = await Farmer.findOne();
        
        if (!farmer) {
            console.log('No farmers found. Please add a farmer first.');
            return;
        }

        // Add a test FCM token (this will be replaced with real token from the app)
        const testToken = 'TEST_FCM_TOKEN_REPLACE_WITH_REAL_TOKEN_FROM_APP';
        
        await farmer.update({ deviceToken: testToken });
        
        console.log(`✅ Added test token to farmer: ${farmer.name} (ID: ${farmer.id})`);
        console.log(`Token: ${testToken}`);
        console.log('\nNote: Replace this with the actual FCM token from your app!');
        console.log('The token will be logged when you log in to the app.');

    } catch (error) {
        console.error('Failed to add test token:', error);
    } finally {
        await sequelize.close();
    }
};

addTestToken();
