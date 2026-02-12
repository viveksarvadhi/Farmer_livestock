const request = require('supertest');
const app = require('../server');
const { sequelize, Farmer, Livestock } = require('../models');
const { generateToken } = require('../utils/authUtils');

let farmerToken;
let farmerId;
let livestockId;

beforeAll(async () => {
    await sequelize.sync({ force: true });

    // Create a farmer directly
    const farmer = await Farmer.create({
        name: 'Test Farmer',
        email: 'test@farmer.com',
        passwordHash: 'hashedpassword',
        phone: '1234567890',
        location: 'Test Location'
    });
    farmerId = farmer.id;
    farmerToken = generateToken({ id: farmer.id, role: 'farmer' });
});

afterAll(async () => {
    await sequelize.close();
});

describe('Livestock Endpoints', () => {
    it('should add new livestock', async () => {
        const res = await request(app)
            .post('/api/livestock')
            .set('Authorization', `Bearer ${farmerToken}`)
            .field('name', 'Bessie')
            .field('type', 'Cow')
            .field('breed', 'Jersey')
            .field('age', 3)
            .field('weight', 450);

        expect(res.statusCode).toEqual(201);
        expect(res.body.success).toBe(true);
        expect(res.body.livestock).toHaveProperty('id');
        expect(res.body.livestock.name).toBe('Bessie');
        expect(res.body.livestock.healthStatus).toBe('Healthy');

        livestockId = res.body.livestock.id;
    });

    it('should get all livestock for farmer', async () => {
        const res = await request(app)
            .get('/api/livestock')
            .set('Authorization', `Bearer ${farmerToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.livestock)).toBe(true);
        expect(res.body.livestock.length).toBe(1);
        expect(res.body.livestock[0].name).toBe('Bessie');
    });

    it('should get livestock by id', async () => {
        const res = await request(app)
            .get(`/api/livestock/${livestockId}`)
            .set('Authorization', `Bearer ${farmerToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(res.body.livestock.id).toBe(livestockId);
    });

    it('should update livestock details', async () => {
        const res = await request(app)
            .put(`/api/livestock/${livestockId}`)
            .set('Authorization', `Bearer ${farmerToken}`)
            .send({
                weight: 460,
                age: 4
            });

        expect(res.statusCode).toEqual(200);
        expect(Number(res.body.livestock.weight)).toBe(460);
        expect(res.body.livestock.age).toBe(4);
    });

    it('should prevent unauthorized access to other farmer livestock', async () => {
        const otherToken = generateToken({ id: 999, role: 'farmer' }); // Fake ID

        const res = await request(app)
            .get(`/api/livestock/${livestockId}`)
            .set('Authorization', `Bearer ${otherToken}`);

        // Since our middleware expects a valid user in DB, if 999 does not exist, it might 401.
        // If we create another farmer properly:
        const farmer2 = await Farmer.create({
            name: 'Farmer 2',
            email: 'f2@test.com',
            passwordHash: 'hash',
        });
        const token2 = generateToken({ id: farmer2.id, role: 'farmer' });

        const res2 = await request(app)
            .get(`/api/livestock/${livestockId}`)
            .set('Authorization', `Bearer ${token2}`);

        expect(res2.statusCode).toEqual(403);
    });
});
