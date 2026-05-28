import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

let socket;

export const useSocket = (userId) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!userId) return;

    // Connect to the backend Socket.IO server
    socket = io('http://localhost:5000');

    // Join the user-specific room
    socket.emit('join_user_room', userId);

    // Listen for real-time notifications
    socket.on('new_notification', (data) => {
      setNotifications((prev) => [data, ...prev]);
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [userId]);

  return { notifications, socket };
};
