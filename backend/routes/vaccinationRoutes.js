const express = require('express');
const router = express.Router();
const vaccinationController = require('../controllers/vaccinationController');
const { authenticateFarmer } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(authenticateFarmer);

router.get('/', vaccinationController.getAllVaccinations);
router.post('/', vaccinationController.addVaccination);
router.get('/:livestockId', vaccinationController.getVaccinationHistory);
router.patch('/:id/complete', vaccinationController.markVaccinationCompleted);
router.post('/:id/certificate', upload.single('certificate'), vaccinationController.uploadCertificate);

module.exports = router;
