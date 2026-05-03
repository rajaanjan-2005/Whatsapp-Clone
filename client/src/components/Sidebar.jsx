import React from 'react';
import { avatarColor } from './MessageBubble';

/**
 * Sidebar — left panel showing all users as contacts.
 *
 * @prop {object}   currentUser   - Logged-in user object
 * @prop {array}    users         - All users from API
 * @prop {object}   activeChat    - Currently selected user
 * @prop {array}    onlineUsers   - Array of online user IDs
 * @prop {Function} onSelectChat  - Called with a user object when row clicked
 * @prop {Function} onLogout      - Called when logout is clicked
 */
const Sidebar = ({ currentUser, users, activeChat, onlineUsers, onSelectChat, onLogout }) => {
  // Exclude self from contact list
  const contacts = users.filter((u) => u._id !== currentUser._id);

  const isOnline = (userId) => onlineUsers.includes(userId);

  return (
    <div className="sidebar">
      {/* Header — current user identity */}
      <div className="sidebar-header">
        <div className="current-user">
          <div className={`avatar ${avatarColor(currentUser.username)}`}>
            {currentUser.username[0].toUpperCase()}
          </div>
          <div>
            <div className="name">{currentUser.username}</div>
            <div className="you-label">● Online</div>
          </div>
        </div>

        <div className="header-actions">
          <button
            id="logout-btn"
            className="logout-btn"
            onClick={onLogout}
            title="Switch user"
          >
            Switch
          </button>
        </div>
      </div>

      {/* Section label */}
      <div className="sidebar-title">Contacts ({contacts.length})</div>

      {/* Contact list */}
      <div className="contact-list">
        {contacts.length === 0 ? (
          <div className="spinner-wrap" style={{ padding: '32px 20px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.83rem' }}>
              No other users found.
            </span>
          </div>
        ) : (
          contacts.map((user) => {
            const online = isOnline(user._id);
            return (
              <div
                key={user._id}
                id={`contact-${user.username.toLowerCase()}`}
                className={`contact-item ${activeChat?._id === user._id ? 'active' : ''}`}
                onClick={() => onSelectChat(user)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectChat(user)}
              >
                <div className="contact-avatar-wrap">
                  <div className={`contact-avatar ${avatarColor(user.username)}`}>
                    {user.username[0].toUpperCase()}
                  </div>
                  {online && <span className="online-badge" title="Online" />}
                </div>

                <div className="contact-info">
                  <div className="contact-name">{user.username}</div>
                  <div className={`contact-status ${online ? 'online' : ''}`}>
                    {online ? 'Online' : 'Tap to chat'}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Sidebar;
