const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmerController');
const { authenticateFarmer } = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');

router.get('/profile', authenticateFarmer, farmerController.getProfile);
router.post('/register-token', authenticateFarmer, farmerController.registerDeviceToken);
router.put('/vet-info', authenticateFarmer, farmerController.updateVetInfo);
router.put('/profile', authenticateFarmer, uploadMiddleware.single('profilePhoto'), farmerController.updateProfile);
router.post('/change-password', authenticateFarmer, farmerController.changePassword);

// Notification routes
router.get('/notifications', authenticateFarmer, farmerController.getNotifications);
router.patch('/notifications/:id', authenticateFarmer, farmerController.updateNotificationStatus);
router.post('/notifications/mark-all-read', authenticateFarmer, farmerController.markAllAsRead);

module.exports = router;
