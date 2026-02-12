const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { authenticateFarmer } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(authenticateFarmer);

router.post('/scan', upload.single('image'), aiController.scanImage);

module.exports = router;
