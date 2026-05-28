const VaultItem = require('../models/VaultItem');
const crypto = require('crypto');

// Setup encryption configuration
const algorithm = 'aes-256-cbc';
// Ensure key is exactly 32 bytes. If not, pad or slice it. 
// For this MVP, we slice to 32 chars to be safe.
const keyString = process.env.ENCRYPTION_KEY || '12345678901234567890123456789012';
const key = Buffer.from(keyString.substring(0, 32), 'utf-8'); 

// Helper function to encrypt text
const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

// Helper function to decrypt text
const decrypt = (text) => {
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
};

// @desc    Get all vault items for a user, filtered by type
// @route   GET /api/vault?type=notes
// @access  Private
const getVaultItems = async (req, res, next) => {
  try {
    const { type } = req.query;
    const query = { user: req.user.id };
    if (type) {
      query.type = type;
    }

    const items = await VaultItem.find(query).sort({ createdAt: -1 });

    // Decrypt content before sending to frontend
    const decryptedItems = items.map(item => {
      let decryptedContent = '';
      try {
        decryptedContent = decrypt(item.content);
      } catch (err) {
        decryptedContent = 'Error decrypting content';
      }
      return {
        _id: item._id,
        type: item.type,
        title: item.title,
        content: decryptedContent,
        createdAt: item.createdAt
      };
    });

    res.status(200).json({ success: true, data: decryptedItems });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new vault item
// @route   POST /api/vault
// @access  Private
const createVaultItem = async (req, res, next) => {
  try {
    const { type, title, content } = req.body;

    if (!type || !title || !content) {
      res.status(400);
      throw new Error('Please provide type, title, and content');
    }

    // Encrypt the sensitive content
    const encryptedContent = encrypt(content);

    const vaultItem = await VaultItem.create({
      user: req.user.id,
      type,
      title,
      content: encryptedContent
    });

    // Return the newly created item with decrypted content so frontend can display immediately
    res.status(201).json({
      success: true,
      data: {
        _id: vaultItem._id,
        type: vaultItem.type,
        title: vaultItem.title,
        content: content, // sending back the plain text the user just typed
        createdAt: vaultItem.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a vault item
// @route   DELETE /api/vault/:id
// @access  Private
const deleteVaultItem = async (req, res, next) => {
  try {
    const vaultItem = await VaultItem.findById(req.params.id);

    if (!vaultItem) {
      res.status(404);
      throw new Error('Vault item not found');
    }

    // CRITICAL: Check if the item belongs to the logged-in user
    if (vaultItem.user.toString() !== req.user.id) {
      res.status(401);
      throw new Error('User not authorized to delete this vault item');
    }

    await vaultItem.deleteOne();

    res.status(200).json({ success: true, id: req.params.id, message: 'Vault item deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVaultItems,
  createVaultItem,
  deleteVaultItem
};
