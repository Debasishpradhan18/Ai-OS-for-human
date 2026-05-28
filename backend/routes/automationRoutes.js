const express = require('express');
const { startWorkflow, scheduleWorkflow } = require('../controllers/automationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/automation/start
// @desc    Trigger an automated multi-agent workflow
// @access  Private
router.post('/start', protect, startWorkflow);

// @route   POST /api/automation/schedule
// @desc    Schedule a workflow for the future
// @access  Private
router.post('/schedule', protect, scheduleWorkflow);

module.exports = router;
