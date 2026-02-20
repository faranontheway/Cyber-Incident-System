const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/auth');

// Routes
router.get('/statistics', authMiddleware, dashboardController.getStatistics);
router.get('/analytics', authMiddleware, dashboardController.getAnalytics);

module.exports = router;
