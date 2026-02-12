const express = require('express');
const router = express.Router();
const { getDashboardStats, getStateDiseaseAnalysis } = require('../controllers/adminController');
const { authenticateAdmin } = require('../middleware/authMiddleware');

// Apply admin authentication to all routes
router.use(authenticateAdmin);

router.get('/dashboard-stats', getDashboardStats);
router.get('/state-disease-analysis', getStateDiseaseAnalysis);
// Backwards compatibility alias: some clients used /disease-states
router.get('/disease-states', getStateDiseaseAnalysis);
router.get('/diseases', require('../controllers/adminController').getUniqueDiseases);

module.exports = router;
