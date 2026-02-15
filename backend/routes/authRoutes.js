const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const upload = require('../middleware/uploadMiddleware');

// Farmer routes
router.post('/register', upload.single('profilePhoto'), authController.register);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshAccessToken);

// Admin routes
router.post('/admin/login', authController.adminLogin);

module.exports = router;
