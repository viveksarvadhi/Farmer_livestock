require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Farmer, Livestock, Vaccination, sequelize } = require('../models');
const { testConnection } = require('../config/database');

const seedVaccinations = async () => {
    try {
        await testConnection();
        console.log('Connected to database');

        // Check if we have farmers and livestock
        const farmers = await Farmer.findAll({ limit: 5 });
        if (farmers.length === 0) {
            console.log('No farmers found. Please add farmers first.');
            return;
        }

        const livestock = await Livestock.findAll({ limit: 10 });
        if (livestock.length === 0) {
            console.log('No livestock found. Please add livestock first.');
            return;
        }

        console.log(`Found ${farmers.length} farmers and ${livestock.length} livestock`);

        // Calculate dates
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);
        
        const twoDaysFromNow = new Date();
        twoDaysFromNow.setDate(today.getDate() + 2);
        
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(today.getDate() + 3);
        
        const lastWeek = new Date();
        lastWeek.setDate(today.getDate() - 7);

        // Sample vaccination data
        const vaccinationsData = [];
        
        // Add vaccinations for the first 3 livestock with upcoming due dates
        if (livestock.length >= 1) {
            vaccinationsData.push({
                livestockId: livestock[0].id,
                vaccineName: 'Foot and Mouth Disease (FMD)',
                vaccinationDate: lastWeek.toISOString().split('T')[0],
                nextDueDate: tomorrow.toISOString().split('T')[0]
            });
        }

        if (livestock.length >= 2) {
            vaccinationsData.push({
                livestockId: livestock[1].id,
                vaccineName: 'Brucellosis',
                vaccinationDate: lastWeek.toISOString().split('T')[0],
                nextDueDate: twoDaysFromNow.toISOString().split('T')[0]
            });
        }

        if (livestock.length >= 3) {
            vaccinationsData.push({
                livestockId: livestock[2].id,
                vaccineName: 'Anthrax',
                vaccinationDate: lastWeek.toISOString().split('T')[0],
                nextDueDate: threeDaysFromNow.toISOString().split('T')[0]
            });
        }

        if (livestock.length >= 4) {
            vaccinationsData.push({
                livestockId: livestock[3].id,
                vaccineName: 'Rabies',
                vaccinationDate: lastWeek.toISOString().split('T')[0],
                nextDueDate: tomorrow.toISOString().split('T')[0]
            });
        }

        if (livestock.length >= 5) {
            vaccinationsData.push({
                livestockId: livestock[4].id,
                vaccineName: 'Blackleg',
                vaccinationDate: lastWeek.toISOString().split('T')[0],
                nextDueDate: twoDaysFromNow.toISOString().split('T')[0]
            });
        }

        // Insert vaccinations
        for (const vacData of vaccinationsData) {
            // Check if vaccination already exists
            const existing = await Vaccination.findOne({
                where: {
                    livestockId: vacData.livestockId,
                    vaccineName: vacData.vaccineName
                }
            });

            if (existing) {
                console.log(`Vaccination already exists for livestock ${vacData.livestockId} - ${vacData.vaccineName}`);
                continue;
            }

            await Vaccination.create(vacData);
            const animal = livestock.find(l => l.id === vacData.livestockId);
            console.log(`✓ Added vaccination: ${vacData.vaccineName} for ${animal.name} (due: ${vacData.nextDueDate})`);
        }

        console.log(`\n✅ Successfully seeded ${vaccinationsData.length} vaccinations`);
        console.log('These vaccinations are due in the next 1-3 days for testing notifications.\n');

    } catch (error) {
        console.error('Failed to seed vaccinations:', error);
    } finally {
        await sequelize.close();
    }
};

seedVaccinations();
