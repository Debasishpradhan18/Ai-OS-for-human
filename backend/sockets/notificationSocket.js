const { getIo } = require('./socketServer');

/**
 * Emit a real-time notification to a specific user
 * @param {string} userId - The MongoDB User ID
 * @param {string} title - The title of the notification
 * @param {string} message - The details of the notification
 * @param {string} type - e.g., 'workflow', 'task', 'ai_insight'
 */
const emitNotificationToUser = (userId, title, message, type = 'info', id = null) => {
  try {
    const io = getIo();
    // Emit the event ONLY to the specific user's room
    io.to(userId.toString()).emit('new_notification', {
      id: id || Date.now().toString(),
      title,
      message,
      type,
      timestamp: new Date().toISOString()
    });
    console.log(`[Real-Time] Notification emitted to user ${userId}`);
  } catch (error) {
    console.error("[Real-Time] Error emitting notification:", error.message);
  }
};

/**
 * Emit an event when a workflow step completes or a task is updated
 */
const emitLiveUpdate = (userId, eventName, payload) => {
  try {
    const io = getIo();
    io.to(userId.toString()).emit(eventName, payload);
  } catch (error) {
    console.error(`[Real-Time] Error emitting ${eventName}:`, error.message);
  }
};

module.exports = {
  emitNotificationToUser,
  emitLiveUpdate
};
