import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { getUsers, getMessages, sendMessage, markAsRead } from '../services/api';
import useSocket from '../hooks/useSocket';

/**
 * ChatPage — the main two-panel WhatsApp layout.
 *
 * @prop {object}   currentUser - Logged-in user object
 * @prop {Function} onLogout    - Navigates back to UserSelector
 */
const ChatPage = ({ currentUser, onLogout }) => {
  const [users, setUsers]             = useState([]);
  const [activeChat, setActiveChat]   = useState(null);
  const [messages, setMessages]       = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  // ── Fetch all users once ──────────────────────────────────────
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await getUsers();
        setUsers(data);

        // Restore the active chat from sessionStorage if it exists
        const savedChatId = sessionStorage.getItem('wa_active_chat');
        if (savedChatId) {
          const chatToRestore = data.find(u => u._id === savedChatId);
          if (chatToRestore) setActiveChat(chatToRestore);
        }
      } catch (err) {
        console.error('Failed to fetch users:', err);
      }
    };
    fetchUsers();
  }, []);

  // ── Save active chat when it changes ──────────────────────────
  useEffect(() => {
    if (activeChat) {
      sessionStorage.setItem('wa_active_chat', activeChat._id);
    } else {
      sessionStorage.removeItem('wa_active_chat');
    }
  }, [activeChat]);

  // ── Fetch messages when active chat changes ───────────────────
  useEffect(() => {
    if (!activeChat) return;

    const fetchMessages = async () => {
      setLoadingMsgs(true);
      setMessages([]); // clear while loading
      try {
        const { data } = await getMessages(currentUser._id, activeChat._id);
        setMessages(data);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      } finally {
        setLoadingMsgs(false);
      }
    };

    fetchMessages();
  }, [activeChat, currentUser._id]);

  // ── Mark messages as read when a chat is opened ───────────────
  // When I open Bob's chat, Bob's messages to me are now "read"
  // → update DB, then tell Bob via socket so his ticks turn blue
  useEffect(() => {
    if (!activeChat) return;

    const doMarkRead = async () => {
      try {
        // sender = activeChat (they sent to me), receiver = currentUser (me)
        await markAsRead(activeChat._id, currentUser._id);
        emitMarkRead(activeChat._id, currentUser._id);
      } catch (err) {
        console.error('Failed to mark messages as read:', err);
      }
    };

    doMarkRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChat?._id]);

  // ── Socket callbacks ──────────────────────────────────────────

  // Incoming message from another user
  const handleReceiveMessage = useCallback(
    (message) => {
      const senderId   = message.sender?._id   || message.sender;
      const receiverId = message.receiver?._id || message.receiver;

      const isRelevant =
        (senderId   === currentUser._id && receiverId === activeChat?._id) ||
        (receiverId === currentUser._id && senderId   === activeChat?._id);

      if (isRelevant) {
        setMessages((prev) => {
          const exists = prev.some((m) => m._id === message._id);
          return exists ? prev : [...prev, message];
        });

        // If I'm the receiver and the chat is already open → mark as read immediately
        if (receiverId === currentUser._id && senderId === activeChat?._id) {
          markAsRead(senderId, currentUser._id).catch(() => {});
          emitMarkRead(senderId, currentUser._id);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser._id, activeChat?._id]
  );

  // Online users list updated
  const handleOnlineUsers = useCallback((ids) => {
    setOnlineUsers(ids);
  }, []);

  // Someone read my messages → turn their ticks blue in my state
  const handleMessagesRead = useCallback(({ senderId, receiverId }) => {
    setMessages((prev) =>
      prev.map((msg) => {
        const msgSenderId   = msg.sender?._id   || msg.sender;
        const msgReceiverId = msg.receiver?._id || msg.receiver;

        // Match: I sent the message and the receiver just read it
        if (msgSenderId === senderId && msgReceiverId === receiverId) {
          return { ...msg, read: true };
        }
        return msg;
      })
    );
  }, []);

  const { emitMessage, emitMarkRead } = useSocket(
    currentUser._id,
    handleReceiveMessage,
    handleOnlineUsers,
    handleMessagesRead
  );

  // ── Send a message ────────────────────────────────────────────
  const handleSend = async (content) => {
    if (!activeChat || !content.trim()) return;

    try {
      // 1. Persist via REST API
      const { data: savedMsg } = await sendMessage(
        currentUser._id,
        activeChat._id,
        content
      );

      // 2. Add to local state (unread by default — receiver hasn't seen it yet)
      setMessages((prev) => [...prev, savedMsg]);

      // 3. Broadcast via Socket.IO so receiver sees it instantly
      emitMessage(savedMsg);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const isContactOnline = activeChat ? onlineUsers.includes(activeChat._id) : false;

  return (
    <div className={`chat-layout ${activeChat ? 'has-active-chat' : ''}`}>
      <Sidebar
        currentUser={currentUser}
        users={users}
        activeChat={activeChat}
        onlineUsers={onlineUsers}
        onSelectChat={setActiveChat}
        onLogout={onLogout}
      />
      <ChatWindow
        activeChat={activeChat}
        currentUser={currentUser}
        messages={messages}
        loading={loadingMsgs}
        isOnline={isContactOnline}
        onSend={handleSend}
      />
    </div>
  );
};

export default ChatPage;
