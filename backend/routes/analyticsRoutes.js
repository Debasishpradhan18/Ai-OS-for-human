const express = require('express');
const { getProductivityAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/analytics/productivity
// @desc    Get user productivity stats, chart data, and AI insights
// @access  Private
router.get('/productivity', protect, getProductivityAnalytics);

module.exports = router;
