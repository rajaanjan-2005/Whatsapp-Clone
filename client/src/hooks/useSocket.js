import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

/**
 * useSocket — manages a Socket.IO connection for a given user.
 *
 * @param {string|null} userId         - The current logged-in user's _id
 * @param {Function}    onMessage      - Callback fired on 'receive_message'
 * @param {Function}    onOnlineUsers  - Callback fired on 'online_users' update
 * @param {Function}    onMessagesRead - Callback fired on 'messages_read'
 */
const useSocket = (userId, onMessage, onOnlineUsers, onMessagesRead) => {
  const socketRef = useRef(null);

  // Store latest callbacks in refs to avoid stale closures
  const onMessageRef = useRef(onMessage);
  const onOnlineUsersRef = useRef(onOnlineUsers);
  const onMessagesReadRef = useRef(onMessagesRead);

  useEffect(() => {
    onMessageRef.current = onMessage;
    onOnlineUsersRef.current = onOnlineUsers;
    onMessagesReadRef.current = onMessagesRead;
  });

  useEffect(() => {
    if (!userId) return;

    const socket = io('/', {
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    const handleConnect = () => {
      socket.emit('join', { userId });
    };

    socket.on('connect', handleConnect);
    socket.on('receive_message', (msg) => onMessageRef.current?.(msg));
    socket.on('online_users', (users) => onOnlineUsersRef.current?.(users));
    socket.on('messages_read', (data) => onMessagesReadRef.current?.(data));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId]);

  /** Relay a new message to the receiver via socket */
  const emitMessage = (message) => {
    if (socketRef.current) {
      socketRef.current.emit('send_message', message);
    }
  };

  /** Tell the server the current user has read all messages */
  const emitMarkRead = (senderId, receiverId) => {
    if (socketRef.current) {
      socketRef.current.emit('mark_read', { senderId, receiverId });
    }
  };

  return { emitMessage, emitMarkRead };
};

export default useSocket;
