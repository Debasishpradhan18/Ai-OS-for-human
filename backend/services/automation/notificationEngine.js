const { emitNotificationToUser } = require('../../sockets/notificationSocket');
const Notification = require('../../models/Notification');

/**
 * Notification Engine
 * Responsibility: Alerts the user across different channels (UI, Email, Webhooks, Sockets) when automated AI tasks happen.
 */
const pushNotification = async (userId, message) => {
  const timestamp = new Date().toISOString();
  console.log(`[NOTIFICATION | User: ${userId} | ${timestamp}]: ${message}`);
  
  try {
    const notif = await Notification.create({
      user: userId,
      message,
      type: 'system'
    });
    // Push live alert to React frontend via Socket.IO
    emitNotificationToUser(userId, 'Workflow Alert', message, 'workflow', notif._id);
  } catch (error) {
    console.error("Failed to save notification:", error);
    // Still emit even if db save fails
    emitNotificationToUser(userId, 'Workflow Alert', message, 'workflow');
  }
};

module.exports = {
  pushNotification,
};
