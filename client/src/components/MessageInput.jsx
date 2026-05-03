import React, { useState } from 'react';

/**
 * MessageInput — controlled input bar with send on Enter or button click.
 *
 * @prop {Function} onSend     - Called with the message string
 * @prop {boolean}  disabled   - Disabled when no chat is selected
 */
const MessageInput = ({ onSend, disabled }) => {
  const [text, setText] = useState('');

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="message-input-bar">
      {/* Emoji placeholder (decorative) */}
      <button className="icon-btn" title="Emoji" disabled={disabled}>😊</button>

      <div className="input-wrap">
        <input
          id="message-input"
          type="text"
          placeholder={disabled ? 'Select a contact to start chatting' : 'Type a message'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          autoComplete="off"
          autoFocus
        />
      </div>

      <button
        id="send-btn"
        className="send-btn"
        onClick={handleSend}
        disabled={!text.trim() || disabled}
        title="Send"
      >
        {/* Paper plane SVG */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
        </svg>
      </button>
    </div>
  );
};

export default MessageInput;
