import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

// Single socket instance for the app lifetime
let socket = null;

const getSocket = () => {
  if (!socket) {
    socket = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      autoConnect: false,
    });
  }
  return socket;
};

/**
 * useSocket — manages a Socket.IO connection for a given user.
 *
 * @param {string|null} userId         - The current logged-in user's _id
 * @param {Function}    onMessage      - Callback fired on 'receive_message'
 * @param {Function}    onOnlineUsers  - Callback fired on 'online_users' update
 * @param {Function}    onMessagesRead - Callback fired on 'messages_read'
 *                                       Payload: { senderId, receiverId }
 */
const useSocket = (userId, onMessage, onOnlineUsers, onMessagesRead) => {
  const sock = useRef(getSocket());

  useEffect(() => {
    if (!userId) return;

    const s = sock.current;

    s.connect();

    s.on('connect', () => {
      s.emit('join', { userId });
    });

    s.on('receive_message', onMessage);
    s.on('online_users', onOnlineUsers);
    s.on('messages_read', onMessagesRead);

    return () => {
      s.off('receive_message', onMessage);
      s.off('online_users', onOnlineUsers);
      s.off('messages_read', onMessagesRead);
      s.disconnect();
      socket = null; // allow fresh socket on next mount
    };
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Relay a new message to the receiver via socket */
  const emitMessage = (message) => {
    sock.current.emit('send_message', message);
  };

  /**
   * Tell the server the current user has read all messages
   * sent by `senderId` to `receiverId` (the current user).
   * The server will forward a `messages_read` event to the sender.
   *
   * @param {string} senderId   - the person who sent the messages
   * @param {string} receiverId - the current user (who just read them)
   */
  const emitMarkRead = (senderId, receiverId) => {
    sock.current.emit('mark_read', { senderId, receiverId });
  };

  return { emitMessage, emitMarkRead };
};

export default useSocket;
