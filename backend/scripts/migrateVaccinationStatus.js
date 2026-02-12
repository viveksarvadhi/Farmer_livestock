require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Vaccination, sequelize } = require('../models');
const { testConnection } = require('../config/database');

const migrateVaccinationStatus = async () => {
    try {
        await testConnection();
        console.log('Connected to database');

        // Find all vaccinations without status
        const vaccinations = await Vaccination.findAll();

        console.log(`Found ${vaccinations.length} vaccinations to check`);

        let updatedCount = 0;

        for (const vaccination of vaccinations) {
            // Set default status if not already set
            if (!vaccination.status) {
                const today = new Date();
                const nextDue = vaccination.nextDueDate ? new Date(vaccination.nextDueDate) : null;

                let status = 'pending';
                
                // If nextDueDate is in the past, mark as overdue
                if (nextDue && nextDue < today) {
                    status = 'overdue';
                }

                await vaccination.update({ status });
                updatedCount++;
                console.log(`✓ Updated vaccination ${vaccination.id} - ${vaccination.vaccineName} to status: ${status}`);
            }
        }

        console.log(`\n✅ Migration complete! Updated ${updatedCount} vaccinations`);

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await sequelize.close();
    }
};

migrateVaccinationStatus();
