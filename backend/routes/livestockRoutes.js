const express = require('express');
const router = express.Router();
const livestockController = require('../controllers/livestockController');
const { authenticateFarmer } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All routes require authentication
router.use(authenticateFarmer);

router.post('/', upload.single('image'), livestockController.addLivestock);
router.get('/', livestockController.getLivestock);
router.get('/:id/timeline', livestockController.getHealthTimeline);
router.get('/:id', livestockController.getLivestockById);
router.put('/:id', livestockController.updateLivestock);

module.exports = router;
