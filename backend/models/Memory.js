const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  memoryType: {
    type: String,
    enum: ['goal', 'project_context', 'conversation', 'preference', 'productivity'],
    required: [true, 'Please specify the type of memory'],
  },
  content: {
    type: String,
    required: [true, 'Memory content is required'],
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
    description: 'Optional structured data related to the memory (e.g., project ID, tags)',
  }
}, { timestamps: true });

// Indexing for faster retrieval based on user and memoryType
memorySchema.index({ user: 1, memoryType: 1 });

module.exports = mongoose.model('Memory', memorySchema);
