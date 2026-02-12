const { Farmer, Livestock, DiseaseRecord, sequelize } = require('./models');

async function debugStats() {
    try {
        console.log('--- Debugging Admin Dashboard Stats ---');

        // 1. Check Raw Counts
        const farmers = await Farmer.findAll();
        console.log(`Total Farmers: ${farmers.length}`);
        farmers.forEach(f => console.log(` - Farmer ID: ${f.id}, Name: ${f.name}, State: ${f.state}`));

        const livestock = await Livestock.findAll();
        console.log(`Total Livestock: ${livestock.length}`);

        const diseases = await DiseaseRecord.findAll();
        console.log(`Total Disease Records: ${diseases.length}`);

        // 2. Check Associations for Disease Records
        console.log('\n--- Checking Disease Record Associations ---');
        for (const d of diseases) {
            const animal = await Livestock.findByPk(d.livestockId, {
                include: [{ model: Farmer }]
            });

            if (animal) {
                console.log(` - Disease ID: ${d.id}, Disease: ${d.diseaseName}, Animal: ${animal.name} (ID: ${animal.id}), Farmer: ${animal.Farmer ? animal.Farmer.name + ' (' + animal.Farmer.state + ')' : 'NULL'}`);
            } else {
                console.log(` - Disease ID: ${d.id} has ORPHANED livestockId: ${d.livestockId}`);
            }
        }

        // 3. Test Aggregation Query
        console.log('\n--- Testing Aggregation Query ---');
        try {
            const affectedStates = await DiseaseRecord.findAll({
                include: [{
                    model: Livestock,
                    required: true, // Force inner join
                    include: [{
                        model: Farmer,
                        required: true, // Force inner join
                        attributes: ['state']
                    }]
                }],
                group: ['Livestock.Farmer.state', 'Livestock.Farmer.id', 'DiseaseRecord.id'] // Grouping might be tricky, let's look at raw count first
            });
            console.log(`Affected States Query Result Length: ${affectedStates.length}`);
        } catch (err) {
            console.error('Aggregation Query Failed:', err.message);
        }

    } catch (error) {
        console.error('Debug Script Error:', error);
    } finally {
        await sequelize.close();
    }
}

debugStats();
