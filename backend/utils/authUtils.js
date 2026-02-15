const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

const comparePassword = async (password, hash) => {
    return await bcrypt.compare(password, hash);
};

const generateToken = (payload) => {
    // Increased to 24 hours for better UX
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
};

const generateRefreshToken = (payload) => {
    // Refresh token lasts 90 days
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, { expiresIn: '90d' });
};

const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
};

module.exports = { hashPassword, comparePassword, generateToken, generateRefreshToken, verifyRefreshToken };
