const { Farmer, sequelize } = require('./models');

async function updateStates() {
    try {
        console.log('--- Updating Farmer States ---');

        // Update Farmer ID 2 (Vivek Ghori) to Gujarat
        await Farmer.update({ state: 'Gujarat' }, { where: { id: 2 } });

        // Update others to distinct states for testing
        await Farmer.update({ state: 'Maharashtra' }, { where: { id: 1 } });
        await Farmer.update({ state: 'Rajasthan' }, { where: { id: 3 } });

        console.log('States updated successfully.');

    } catch (error) {
        console.error('Update Error:', error);
    } finally {
        await sequelize.close();
    }
}

updateStates();
