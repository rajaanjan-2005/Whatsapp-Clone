import React, { useEffect, useRef } from 'react';
import MessageBubble, { avatarColor } from './MessageBubble';
import MessageInput from './MessageInput';

/**
 * ChatWindow — right panel showing message history + input bar.
 *
 * @prop {object}   activeChat    - The selected contact to chat with
 * @prop {object}   currentUser   - Logged-in user object
 * @prop {array}    messages      - Array of message objects for this conversation
 * @prop {boolean}  loading       - True while fetching messages
 * @prop {boolean}  isOnline      - Whether the active contact is online
 * @prop {Function} onSend        - Called with message content string
 */
const ChatWindow = ({ activeChat, currentUser, messages, loading, isOnline, onSend }) => {
  const feedRef = useRef(null);

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages]);

  // Group messages by date for date dividers
  const groupByDate = (msgs) => {
    const groups = [];
    let lastDate = null;

    msgs.forEach((msg) => {
      const date = new Date(msg.timestamp).toLocaleDateString([], {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      if (date !== lastDate) {
        groups.push({ type: 'divider', label: date, key: `div-${date}` });
        lastDate = date;
      }
      groups.push({ type: 'message', data: msg, key: msg._id });
    });

    return groups;
  };

  /* ── Empty state: no chat selected ────────────────────────── */
  if (!activeChat) {
    return (
      <div className="chat-panel">
        <div className="chat-empty">
          <div className="chat-empty-icon">💬</div>
          <h3>WhatsApp Web Clone</h3>
          <p>Select a contact from the left to start a conversation</p>
        </div>
        <MessageInput onSend={onSend} disabled />
      </div>
    );
  }

  const items = groupByDate(messages);

  return (
    <div className="chat-panel">
      {/* Chat header */}
      <div className="chat-header">
        <div className={`avatar ${avatarColor(activeChat.username)}`} style={{ position: 'relative' }}>
          {activeChat.username[0].toUpperCase()}
          {isOnline && <span className="online-badge" title="Online" />}
        </div>
        <div className="chat-header-info">
          <div className="chat-name">{activeChat.username}</div>
          <div className={`chat-status ${isOnline ? 'online' : ''}`}>
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      </div>

      {/* Messages feed */}
      <div className="messages-feed" ref={feedRef} id="messages-feed">
        {loading ? (
          <div className="spinner-wrap" style={{ flex: 1 }}>
            <div className="spinner" />
            <span>Loading messages…</span>
          </div>
        ) : messages.length === 0 ? (
          <div
            className="spinner-wrap"
            style={{ flex: 1, flexDirection: 'column', color: 'var(--text-muted)' }}
          >
            <span style={{ fontSize: '2rem' }}>👋</span>
            <span>Say hello to {activeChat.username}!</span>
          </div>
        ) : (
          items.map((item) =>
            item.type === 'divider' ? (
              <div className="date-divider" key={item.key}>
                <span>{item.label}</span>
              </div>
            ) : (
              <MessageBubble
                key={item.key}
                message={item.data}
                currentUserId={currentUser._id}
              />
            )
          )
        )}
      </div>

      {/* Input bar */}
      <MessageInput onSend={onSend} disabled={false} />
    </div>
  );
};

export default ChatWindow;
