const Memory = require('../models/Memory');

/**
 * @desc    Save a new memory for the user
 * @route   POST /api/memory/save
 * @access  Private
 */
const saveMemory = async (req, res, next) => {
  try {
    const { memoryType, content, metadata } = req.body;

    if (!memoryType || !content) {
      res.status(400);
      throw new Error('Memory type and content are required');
    }

    const memory = await Memory.create({
      user: req.user._id || req.user.id,
      memoryType,
      content,
      metadata: metadata || {},
    });

    res.status(201).json({
      success: true,
      data: memory,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve user memories
 * @route   GET /api/memory
 * @access  Private
 */
const getMemories = async (req, res, next) => {
  try {
    // Optional query parameter to filter by memoryType
    const { type } = req.query;
    
    let query = { user: req.user._id || req.user.id };
    if (type) {
      query.memoryType = type;
    }

    // Sort by newest first
    const memories = await Memory.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: memories.length,
      data: memories,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  saveMemory,
  getMemories,
};
