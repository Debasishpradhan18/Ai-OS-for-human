const express = require('express');
const router = express.Router();
const { getVaultItems, createVaultItem, deleteVaultItem } = require('../controllers/vaultController');
const { protect } = require('../middleware/authMiddleware');

// Clean routing setup
// Applying the 'protect' middleware to ALL routes in this file
router.use(protect);

router.route('/')
  .get(getVaultItems)
  .post(createVaultItem);

router.route('/:id')
  .delete(deleteVaultItem);

module.exports = router;
