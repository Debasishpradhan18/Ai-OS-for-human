const express = require('express');
const { handleChat, generateRoadmap } = require('../controllers/aiController');
// Use the authentication middleware to protect the route
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/ai/chat
// @desc    Send a prompt to the AI and get a response
// @access  Private 
router.post('/chat', protect, handleChat);

// @route   POST /api/ai/generate-roadmap
// @desc    Generate a goal roadmap and save tasks
// @access  Private 
router.post('/generate-roadmap', protect, generateRoadmap);

module.exports = router;
