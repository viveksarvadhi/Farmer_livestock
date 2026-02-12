const request = require('supertest');
const app = require('../server');
const { sequelize, Farmer } = require('../models');

beforeAll(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe('Authentication Endpoints', () => {
    it('should register a new farmer', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .field('name', 'Test Farmer')
            .field('email', 'test@example.com')
            .field('password', 'password123')
            .field('phone', '1234567890')
            .field('location', 'Farmville');

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('success', true);
        expect(res.body.farmer).toHaveProperty('email', 'test@example.com');
    });

    it('should login the registered farmer', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'password123'
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
    });

    it('should fail login with wrong password', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'wrongpassword'
            });

        expect(res.statusCode).toEqual(401);
    });
});
