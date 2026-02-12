const express = require('express');
const router = express.Router();
const diseaseController = require('../controllers/diseaseController');
const { authenticateFarmer } = require('../middleware/authMiddleware');

router.use(authenticateFarmer);

router.post('/', diseaseController.addDisease);
router.get('/:livestockId', diseaseController.getDiseaseHistory);

module.exports = router;
