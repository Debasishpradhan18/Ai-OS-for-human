const express = require('express');
const { saveMemory, getMemories } = require('../controllers/memoryController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/memory/save
// @desc    Save a new memory for the AI context
// @access  Private
router.post('/save', protect, saveMemory);

// @route   GET /api/memory
// @desc    Retrieve memories for the AI context
// @access  Private
router.get('/', protect, getMemories);

module.exports = router;
