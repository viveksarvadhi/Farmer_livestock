const { Farmer, Admin } = require('../models');
const { Op } = require('sequelize');
const { hashPassword, comparePassword, generateToken, generateRefreshToken, verifyRefreshToken } = require('../utils/authUtils');
const fs = require('fs');

const register = async (req, res) => {
    try {
        // Trim all input fields to remove leading/trailing whitespace
        const name = req.body.name?.trim();
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;
        const phone = req.body.phone?.trim();
        const location = req.body.location?.trim();
        const state = req.body.state?.trim();
        const profilePhoto = req.file;

        // Validation
        if (!name || !email || !password) {
            if (profilePhoto) fs.unlinkSync(profilePhoto.path); // Clean up uploaded file
            return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
        }

        const existingFarmer = await Farmer.findOne({ where: { email } });
        if (existingFarmer) {
            if (profilePhoto) fs.unlinkSync(profilePhoto.path);
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        const passwordHash = await hashPassword(password);
        const profilePhotoUrl = profilePhoto ? `/uploads/${profilePhoto.filename}` : null;

        const farmer = await Farmer.create({
            name,
            email,
            passwordHash,
            phone,
            location,
            state,
            profilePhotoUrl
        });

        // Return farmer data without password
        const farmerData = farmer.toJSON();
        delete farmerData.passwordHash;

        const token = generateToken({ id: farmer.id, role: 'farmer' });
        const       refreshToken = generateRefreshToken({ id: farmer.id, role: 'farmer' });

        res.status(201).json({
            success: true,
            message: 'Farmer registered successfully',
            token,
            refreshToken,
            farmer: farmerData
        });

    } catch (error) {
        console.error('Registration error:', error);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
};

const login = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const identifier = req.body.identifier?.trim().toLowerCase();
        const password = req.body.password;
        const loginId = identifier || email;

        if (!loginId || !password) {
            return res.status(400).json({ success: false, message: 'Email/Username and password are required' });
        }

        // 1. Try Farmer Login (by email)
        const farmer = await Farmer.findOne({
            where: {
                [Op.or]: [
                    { email: loginId },
                    { phone: loginId }
                ]
            }
        });
        if (farmer) {
            const isMatch = await comparePassword(password, farmer.passwordHash);
            if (isMatch) {
                const token = generateToken({ id: farmer.id, role: 'farmer' });
                const refreshToken = generateRefreshToken({ id: farmer.id, role: 'farmer' });
                const farmerData = farmer.toJSON();
                delete farmerData.passwordHash;
                return res.json({
                    success: true,
                    token,
                    refreshToken,
                    farmer: { ...farmerData, role: 'farmer' }
                });
            }
        }

        // 2. Try Admin Login (by username/email/phone)
        const admin = await Admin.findOne({
            where: {
                [Op.or]: [
                    { email: loginId },
                    { phone: loginId },
                    { username: loginId }
                ]
            }
        });
        if (admin) {
            const isMatch = await comparePassword(password, admin.passwordHash);
            if (isMatch) {
                const token = generateToken({ id: admin.id, role: 'admin' });
                const refreshToken = generateRefreshToken({ id: admin.id, role: 'admin' });
                return res.json({
                    success: true,
                    token,
                    refreshToken,
                    farmer: { id: admin.id, name: admin.name || admin.username || admin.email || 'Admin', role: 'admin' } // Sending as 'farmer' key to match frontend expectation for now, or update frontend to use 'user'
                });
            }
        }

        return res.status(401).json({ success: false, message: 'Invalid credentials' });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
};

// Admin login could be here or separately
const adminLogin = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ success: false, message: 'Username and password are required' });
        }

        const admin = await Admin.findOne({
            where: {
                [Op.or]: [
                    { username },
                    { email: username },
                    { phone: username }
                ]
            }
        });
        if (!admin) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await comparePassword(password, admin.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const token = generateToken({ id: admin.id, role: 'admin' });
        const refreshToken = generateRefreshToken({ id: admin.id, role: 'admin' });

        res.json({
            success: true,
            token,
            refreshToken,
            admin: { id: admin.id, username: admin.username }
        });

    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
}

const refreshAccessToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({ success: false, message: 'Refresh token required' });
        }

        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);

        // Generate new access token
        const newToken = generateToken({ id: decoded.id, role: decoded.role });

        res.json({
            success: true,
            token: newToken
        });
    } catch (error) {
        console.error('Token refresh error:', error);
        return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }
};

module.exports = { register, login, adminLogin, refreshAccessToken };
