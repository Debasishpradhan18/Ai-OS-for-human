const { Server } = require('socket.io');

let io;

/**
 * Initialize the Socket.IO server
 */
const initSocketServer = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // In production, restrict this to your frontend URL (e.g., http://localhost:3000)
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    // Users can join a "room" specific to their User ID. 
    // This allows us to send private notifications only to them.
    socket.on('join_user_room', (userId) => {
      socket.join(userId);
      console.log(`[Socket.IO] Client ${socket.id} joined room: ${userId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

/**
 * Get the initialized Socket.IO instance
 */
const getIo = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

module.exports = {
  initSocketServer,
  getIo
};
