import React, { useEffect, useState } from 'react';
import { getUsers } from '../services/api';

// Deterministic avatar color based on username initial
const avatarColor = (username) => {
  const idx = username.charCodeAt(0) % 8;
  return `avatar-${idx}`;
};

const UserSelector = ({ onSelectUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await getUsers();
        setUsers(data);
      } catch {
        setError('Could not load users. Is the server running?');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="user-selector-page">
      <div className="user-selector-card">
        {/* Logo */}
        <div className="logo">
          <div className="logo-icon">💬</div>
          <div>
            <h1>WhatsApp</h1>
            <p>Web Clone</p>
          </div>
        </div>

        <h2>Continue as</h2>

        {loading && (
          <div className="spinner-wrap">
            <div className="spinner" />
            <span>Loading users…</span>
          </div>
        )}

        {error && (
          <div className="spinner-wrap" style={{ color: 'var(--danger)' }}>
            ⚠️ {error}
          </div>
        )}

        {!loading && !error && (
          <div className="user-list-select">
            {users.map((user) => (
              <button
                key={user._id}
                id={`select-user-${user.username.toLowerCase()}`}
                className="user-select-btn"
                onClick={() => onSelectUser(user)}
              >
                <div className={`avatar ${avatarColor(user.username)}`}>
                  {user.username[0].toUpperCase()}
                </div>
                <div className="user-info">
                  <div className="name">{user.username}</div>
                  <div className="subtitle">Click to chat as {user.username}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserSelector;
