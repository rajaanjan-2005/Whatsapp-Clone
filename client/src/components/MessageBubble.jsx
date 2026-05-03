import React from 'react';

// Deterministic avatar color class based on username
export const avatarColor = (username = '') => {
  const idx = (username.charCodeAt(0) || 0) % 8;
  return `avatar-${idx}`;
};

/**
 * MessageBubble — renders a single chat message aligned left or right.
 *
 * @prop {object}  message      - Full message object { sender, receiver, content, timestamp }
 * @prop {string}  currentUserId - _id of the logged-in user
 */
const MessageBubble = ({ message, currentUserId }) => {
  const isSent = (message.sender?._id || message.sender) === currentUserId;
  const direction = isSent ? 'sent' : 'received';

  const formatTime = (ts) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`message-row ${direction}`}>
      <div className={`bubble ${direction}`}>
        <div className="bubble-content">{message.content}</div>
        <div className="bubble-meta">
          <span className="bubble-time">{formatTime(message.timestamp)}</span>
          {isSent && (
            <span
              style={{
                fontSize: '0.7rem',
                color: message.read ? '#53bdeb' : '#8696a0',
                transition: 'color 0.4s ease',
                letterSpacing: '-1px',
              }}
              title={message.read ? 'Read' : 'Sent'}
            >
              ✓✓
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
