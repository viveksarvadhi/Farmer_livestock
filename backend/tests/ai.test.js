const request = require('supertest');
const app = require('../server');
const { sequelize, Farmer } = require('../models');
const { generateToken } = require('../utils/authUtils');
const path = require('path');
const fs = require('fs');

let farmerToken;

beforeAll(async () => {
    await sequelize.sync({ force: true });

    const farmer = await Farmer.create({
        name: 'Test Farmer',
        email: 'ai@test.com',
        passwordHash: 'hashed',
        location: 'Test Farm'
    });
    farmerToken = generateToken({ id: farmer.id, role: 'farmer' });

    // Create a dummy image for testing
    if (!fs.existsSync('uploads')) {
        fs.mkdirSync('uploads');
    }
    fs.writeFileSync('uploads/test-cow.jpg', 'fake image content');
});

afterAll(async () => {
    await sequelize.close();
    // Clean up
    try {
        fs.unlinkSync('uploads/test-cow.jpg');
    } catch (e) { }
});

describe('AI Endpoints', () => {
    it('should analyze an uploaded image', async () => {
        // using a real file for upload simulation is tricky without a real file on disk
        // We created 'uploads/test-cow.jpg' but we need to upload it via supertest
        // Supertest expects a path to attach

        const res = await request(app)
            .post('/api/ai/scan')
            .set('Authorization', `Bearer ${farmerToken}`)
            .attach('image', 'uploads/test-cow.jpg');

        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(res.body.suggestions).toBeDefined();
        expect(Array.isArray(res.body.suggestions)).toBe(true);
        expect(res.body.suggestions[0]).toHaveProperty('diseaseName');
        expect(res.body.suggestions[0]).toHaveProperty('confidence');
    });

    it('should fail without image', async () => {
        const res = await request(app)
            .post('/api/ai/scan')
            .set('Authorization', `Bearer ${farmerToken}`);

        expect(res.statusCode).toEqual(400);
        expect(res.body.success).toBe(false);
    });
});
