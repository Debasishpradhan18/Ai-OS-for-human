const User = require('../models/User');
const Notification = require('../models/Notification');

// GET /api/user/settings
const getSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, settings: user.settings || {} });
  } catch (error) {
    next(error);
  }
};

// PUT /api/user/settings
const updateSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.settings = { ...user.settings, ...req.body };
    await user.save();
    res.json({ success: true, settings: user.settings });
  } catch (error) {
    next(error);
  }
};

// GET /api/user/notifications
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
};

// PUT /api/user/notifications/read
const markNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, readStatus: false }, { readStatus: true });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateSettings,
  getNotifications,
  markNotificationsRead
};
