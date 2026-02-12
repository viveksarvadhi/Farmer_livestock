const { Admin, sequelize } = require('../models');
const { Op } = require('sequelize');
const { hashPassword } = require('../utils/authUtils');
const { testConnection } = require('../config/database');

const seedAdmin = async () => {
    try {
        await testConnection();
        // Force sync to ensure table exists (careful in prod)
        await sequelize.sync();

        const adminUsername = 'admin';
        const adminEmail = 'admin@farm.com';
        const adminName = 'Admin';
        const adminPassword = 'admin123'; // Default password

        // Check if admin exists
        const existingAdmin = await Admin.findOne({
            where: {
                [Op.or]: [
                    { username: adminUsername },
                    { email: adminEmail }
                ]
            }
        });
        if (existingAdmin) {
            console.log('Admin user already exists.');
            return;
        }

        const passwordHash = await hashPassword(adminPassword);

        await Admin.create({
            username: adminUsername,
            name: adminName,
            email: adminEmail,
            passwordHash,
            role: 'SuperAdmin',
            status: 'Active'
        });

        console.log(`Admin created successfully.`);
        console.log(`Username: ${adminUsername}`);
        console.log(`Email: ${adminEmail}`);
        console.log(`Password: ${adminPassword}`);

    } catch (error) {
        console.error('Failed to seed admin:', error);
    } finally {
        await sequelize.close();
    }
};

seedAdmin();
