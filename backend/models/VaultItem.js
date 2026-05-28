const mongoose = require('mongoose');

const vaultItemSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  type: {
    type: String,
    required: true,
    enum: ['notes', 'keys', 'prompts', 'roadmaps', 'workflows']
  },
  title: {
    type: String,
    required: [true, 'Please add a title for the vault item']
  },
  content: {
    type: String,
    required: [true, 'Please add content to secure in the vault']
  }
}, { timestamps: true });

module.exports = mongoose.model('VaultItem', vaultItemSchema);
