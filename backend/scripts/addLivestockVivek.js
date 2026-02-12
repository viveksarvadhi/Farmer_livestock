const { sequelize, Farmer, Livestock } = require('../models');

async function addLivestockToVivek() {
    try {
        // Connect to database
        await sequelize.authenticate();
        console.log('✓ Database connection established');

        // Find Vivek Ghori
        const farmer = await Farmer.findOne({
            where: { name: 'Vivek Ghori' }
        });

        if (!farmer) {
            console.log('❌ Farmer "Vivek Ghori" not found');
            process.exit(1);
        }

        console.log(`✓ Found farmer: ${farmer.name} (ID: ${farmer.id})`);

        // Livestock data for Vivek Ghori
        const livestockData = [
            {
                farmerId: farmer.id,
                name: 'Gaur (Bull)',
                type: 'cow',
                breed: 'Gir',
                age: 5,
                weight: 650.50,
                healthStatus: 'Healthy',
                imageUrl: null
            },
            {
                farmerId: farmer.id,
                name: 'Priya (Cow)',
                type: 'cow',
                breed: 'Jersey',
                age: 4,
                weight: 520.25,
                healthStatus: 'Healthy',
                imageUrl: null
            },
            {
                farmerId: farmer.id,
                name: 'Buffalo Raja',
                type: 'buffalo',
                breed: 'Murrah',
                age: 6,
                weight: 750.00,
                healthStatus: 'Healthy',
                imageUrl: null
            },
            {
                farmerId: farmer.id,
                name: 'Goat Herd 1',
                type: 'goat',
                breed: 'Boer',
                age: 2,
                weight: 65.50,
                healthStatus: 'Healthy',
                imageUrl: null
            },
            {
                farmerId: farmer.id,
                name: 'Sheep Group',
                type: 'sheep',
                breed: 'Dorper',
                age: 3,
                weight: 75.00,
                healthStatus: 'Healthy',
                imageUrl: null
            },
            {
                farmerId: farmer.id,
                name: 'Chicken Flock',
                type: 'chicken',
                breed: 'Broiler',
                age: 1,
                weight: 2.50,
                healthStatus: 'Healthy',
                imageUrl: null
            }
        ];

        // Check if livestock already exists
        const existingLivestock = await Livestock.findAll({
            where: { farmerId: farmer.id }
        });

        if (existingLivestock.length > 0) {
            console.log(`⚠️  Farmer already has ${existingLivestock.length} livestock`);
            console.log('Existing livestock:');
            existingLivestock.forEach((l) => {
                console.log(`  - ${l.name} (${l.type}) - ID: ${l.id}`);
            });
            console.log('\nContinuing to add more livestock...');
        }

        // Create livestock records
        const created = await Livestock.bulkCreate(livestockData);
        console.log(`\n✓ Successfully added ${created.length} livestock records:`);
        
        created.forEach((livestock) => {
            console.log(`  ✓ ${livestock.name} (${livestock.type}) - Age: ${livestock.age} years, Weight: ${livestock.weight} kg`);
        });

        console.log(`\n✓ Total livestock for ${farmer.name}: ${existingLivestock.length + created.length}`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Error adding livestock:', error);
        process.exit(1);
    }
}

addLivestockToVivek();
