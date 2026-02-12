const request = require('supertest');
const app = require('../server');
const { sequelize, Farmer, Livestock, DiseaseRecord } = require('../models');
const { generateToken } = require('../utils/authUtils');

let farmerToken;
let livestockId;

beforeAll(async () => {
    await sequelize.sync({ force: true });

    const farmer = await Farmer.create({
        name: 'Test Farmer',
        email: 'disease@test.com',
        passwordHash: 'hashed',
        location: 'Test Farm'
    });
    farmerToken = generateToken({ id: farmer.id, role: 'farmer' });

    const livestock = await Livestock.create({
        farmerId: farmer.id,
        name: 'Sickly',
        type: 'Cow'
    });
    livestockId = livestock.id;
});

afterAll(async () => {
    await sequelize.close();
});

describe('Disease Endpoints', () => {
    it('should add a disease record and update health status', async () => {
        const res = await request(app)
            .post('/api/disease')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({
                livestockId,
                diseaseName: 'Flu',
                symptoms: 'Coughing',
                severity: 'Medium',
                diagnosisDate: '2023-10-27'
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body.success).toBe(true);
        expect(res.body.diseaseRecord).toHaveProperty('id');
        expect(res.body.livestockUpdated.healthStatus).toBe('Sick');

        // Verify DB update
        const livestock = await Livestock.findByPk(livestockId);
        expect(livestock.healthStatus).toBe('Sick');
    });

    it('should get disease history', async () => {
        const res = await request(app)
            .get(`/api/disease/${livestockId}`)
            .set('Authorization', `Bearer ${farmerToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.diseases.length).toBe(1);
        expect(res.body.diseases[0].diseaseName).toBe('Flu');
    });
});
