const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getSettings,
  updateSettings,
  getNotifications,
  markNotificationsRead
} = require('../controllers/userController');

router.get('/settings', protect, getSettings);
router.put('/settings', protect, updateSettings);
router.get('/notifications', protect, getNotifications);
router.put('/notifications/read', protect, markNotificationsRead);

module.exports = router;
