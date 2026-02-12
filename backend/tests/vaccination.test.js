const request = require('supertest');
const app = require('../server');
const { sequelize, Farmer, Livestock, Vaccination } = require('../models');
const { generateToken } = require('../utils/authUtils');

let farmerToken;
let livestockId;

beforeAll(async () => {
    await sequelize.sync({ force: true });

    const farmer = await Farmer.create({
        name: 'Test Farmer',
        email: 'vaccine@test.com',
        passwordHash: 'hashed',
        location: 'Test Farm'
    });
    farmerToken = generateToken({ id: farmer.id, role: 'farmer' });

    const livestock = await Livestock.create({
        farmerId: farmer.id,
        name: 'Healthy Cow',
        type: 'Cow'
    });
    livestockId = livestock.id;
});

afterAll(async () => {
    await sequelize.close();
});

describe('Vaccination Endpoints', () => {
    it('should add a vaccination record', async () => {
        const res = await request(app)
            .post('/api/vaccination')
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({
                livestockId,
                vaccineName: 'FMD',
                vaccinationDate: '2023-11-01',
                nextDueDate: '2024-05-01'
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body.success).toBe(true);
        expect(res.body.vaccination).toHaveProperty('id');
        expect(res.body.vaccination.vaccineName).toBe('FMD');
    });

    it('should get vaccination history', async () => {
        const res = await request(app)
            .get(`/api/vaccination/${livestockId}`)
            .set('Authorization', `Bearer ${farmerToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.vaccinations.length).toBe(1);
        expect(res.body.vaccinations[0].vaccineName).toBe('FMD');
    });
});
