const { Farmer, Livestock, DiseaseRecord, sequelize } = require('../models');
const { hashPassword } = require('../utils/authUtils');

const testData = [
    {
        farmer: {
            name: 'Rajesh Kumar',
            email: 'rajesh@example.com',
            phone: '9876543210',
            state: 'Maharashtra',
            district: 'Pune',
            village: 'Koregaon',
        },
        livestock: [
            { name: 'Cow-01', type: 'Cow', breed: 'Holstein', age: 5 },
            { name: 'Cow-02', type: 'Cow', breed: 'Jersey', age: 3 },
        ],
        diseases: [
            { diseaseName: 'Foot and Mouth Disease', severity: 'High', diagnosisDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
            { diseaseName: 'Lumpy Skin Disease', severity: 'Medium', diagnosisDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
        ]
    },
    {
        farmer: {
            name: 'Priya Singh',
            email: 'priya@example.com',
            phone: '8765432109',
            state: 'Gujarat',
            district: 'Ahmedabad',
            village: 'Bavla',
        },
        livestock: [
            { name: 'Goat-01', type: 'Goat', breed: 'Beetal', age: 2 },
            { name: 'Goat-02', type: 'Goat', breed: 'Jamunapari', age: 1 },
        ],
        diseases: [
            { diseaseName: 'Goat Pox', severity: 'High', diagnosisDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
            { diseaseName: 'Foot and Mouth Disease', severity: 'Low', diagnosisDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
        ]
    },
    {
        farmer: {
            name: 'Amit Patel',
            email: 'amit@example.com',
            phone: '7654321098',
            state: 'Rajasthan',
            district: 'Jodhpur',
            village: 'Bilara',
        },
        livestock: [
            { name: 'Buffalo-01', type: 'Buffalo', breed: 'Murrah', age: 4 },
        ],
        diseases: [
            { diseaseName: 'Lumpy Skin Disease', severity: 'High', diagnosisDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            { diseaseName: 'Brucellosis', severity: 'Medium', diagnosisDate: new Date() },
        ]
    },
    {
        farmer: {
            name: 'Kavya Desai',
            email: 'kavya@example.com',
            phone: '6543210987',
            state: 'Karnataka',
            district: 'Bangalore',
            village: 'Bannerghatta',
        },
        livestock: [
            { name: 'Sheep-01', type: 'Sheep', breed: 'Merino', age: 3 },
            { name: 'Sheep-02', type: 'Sheep', breed: 'Dorper', age: 2 },
        ],
        diseases: [
            { diseaseName: 'Sheep Pox', severity: 'High', diagnosisDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
            { diseaseName: 'Foot and Mouth Disease', severity: 'High', diagnosisDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
        ]
    },
    {
        farmer: {
            name: 'Mohammad Ali',
            email: 'ali@example.com',
            phone: '5432109876',
            state: 'Uttar Pradesh',
            district: 'Kanpur',
            village: 'Bithur',
        },
        livestock: [
            { name: 'Pig-01', type: 'Pig', breed: 'Hampshire', age: 2 },
            { name: 'Pig-02', type: 'Pig', breed: 'Yorkshire', age: 1 },
        ],
        diseases: [
            { diseaseName: 'African Swine Fever', severity: 'High', diagnosisDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
            { diseaseName: 'Lumpy Skin Disease', severity: 'Low', diagnosisDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) },
        ]
    }
];

async function seedTestData() {
    try {
        console.log('🌱 Starting to seed test disease data...\n');

        // Clear existing test data
        console.log('🗑️  Clearing existing test data...');
        await sequelize.truncate({ cascade: true });

        // Seed data
        for (let i = 0; i < testData.length; i++) {
            const data = testData[i];
            console.log(`\n📍 Creating farmer ${i + 1}/5: ${data.farmer.name}`);

            // Hash password
            const passwordHash = await hashPassword('password123');

            // Create farmer
            const farmer = await Farmer.create({
                ...data.farmer,
                passwordHash,
            });
            console.log(`   ✓ Farmer created: ${farmer.name} (${farmer.state})`);

            // Create livestock
            for (const livestockData of data.livestock) {
                const livestock = await Livestock.create({
                    ...livestockData,
                    farmerId: farmer.id,
                });
                console.log(`   ✓ Livestock created: ${livestock.name} (${livestock.type})`);

                // Create disease records for this livestock
                for (const diseaseData of data.diseases) {
                    const disease = await DiseaseRecord.create({
                        ...diseaseData,
                        livestockId: livestock.id,
                    });
                    console.log(`     ✓ Disease recorded: ${disease.diseaseName} (${disease.severity})`);
                }
            }
        }

        console.log('\n✅ Test data seeding completed successfully!');
        console.log('\n📊 Summary:');
        console.log('   - Farmers: 5');
        console.log('   - Livestock: 11');
        console.log('   - Disease Records: 14');
        console.log('\n🗺️  States covered: Maharashtra, Gujarat, Rajasthan, Karnataka, Uttar Pradesh');
        console.log('🦠 Diseases: Foot and Mouth Disease, Lumpy Skin Disease, Goat Pox, Brucellosis, Sheep Pox, African Swine Fever');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding test data:', error);
        process.exit(1);
    }
}

seedTestData();
