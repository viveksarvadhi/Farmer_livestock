require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Farmer, Livestock, Vaccination, DiseaseRecord, sequelize } = require('../models');
const { testConnection } = require('../config/database');

const checkData = async () => {
    try {
        await testConnection();
        console.log('Connected to database\n');

        // Check farmers
        const farmers = await Farmer.findAll();
        console.log(`📊 Found ${farmers.length} farmers:`);
        farmers.forEach(f => console.log(`  - ${f.name} (ID: ${f.id})`));
        console.log('');

        // Check livestock
        const livestock = await Livestock.findAll();
        console.log(`🐄 Found ${livestock.length} livestock:`);
        livestock.forEach(l => console.log(`  - ${l.name} (ID: ${l.id}, Farmer: ${l.farmerId})`));
        console.log('');

        // Check vaccinations
        const vaccinations = await Vaccination.findAll();
        console.log(`💉 Found ${vaccinations.length} vaccinations:`);
        vaccinations.forEach(v => console.log(`  - ${v.vaccineName} for livestock ${v.livestockId} (Status: ${v.status || 'NO STATUS'})`));
        console.log('');

        // Check diseases
        const diseases = await DiseaseRecord.findAll();
        console.log(`🩺 Found ${diseases.length} disease records:`);
        diseases.forEach(d => console.log(`  - ${d.symptoms} for livestock ${d.livestockId}`));
        console.log('');

        // Check specific livestock data
        if (livestock.length > 0) {
            const firstLivestock = livestock[0];
            console.log(`\n🔍 Checking data for livestock "${firstLivestock.name}" (ID: ${firstLivestock.id}):`);
            
            const livestockVaccinations = await Vaccination.findAll({
                where: { livestockId: firstLivestock.id }
            });
            console.log(`  - Vaccinations: ${livestockVaccinations.length}`);
            
            const livestockDiseases = await DiseaseRecord.findAll({
                where: { livestockId: firstLivestock.id }
            });
            console.log(`  - Disease records: ${livestockDiseases.length}`);
            
            if (livestockVaccinations.length === 0 && livestockDiseases.length === 0) {
                console.log('\n❌ NO DATA for this livestock - timeline will be empty!');
            } else {
                console.log('\n✅ Data exists for this livestock - timeline should show records');
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
};

checkData();
