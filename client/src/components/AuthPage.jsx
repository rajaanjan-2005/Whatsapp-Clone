import React, { useState } from 'react';
import { loginUser, registerUser } from '../services/api';

const avatarColor = (username = '') => {
  const idx = (username.charCodeAt(0) || 0) % 8;
  return `avatar-${idx}`;
};

/**
 * AuthPage — Two-tab login/register
 */
const AuthPage = ({ onAuthSuccess }) => {
  const [tab, setTab]           = useState('login');   // 'login' | 'register'
  const [identifier, setId]     = useState('');        // username for login
  const [username, setUsername] = useState('');        // username for register
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const reset = () => {
    setId(''); setUsername(''); setError('');
  };

  const switchTab = (t) => { setTab(t); reset(); };

  // ── Sign In ──────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) { setError('Please enter your username.'); return; }

    setLoading(true); setError('');
    try {
      const { data } = await loginUser(identifier.trim());
      onAuthSuccess(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Register ─────────────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!username.trim() || username.trim().length < 2) {
      setError('Username must be at least 2 characters.'); return;
    }

    setLoading(true); setError('');
    try {
      const { data } = await registerUser(username.trim());
      onAuthSuccess(data);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError('Server endpoint not found. PLEASE RESTART YOUR BACKEND SERVER.');
      } else {
        setError(err.response?.data?.error || `Registration failed (${err.message}).`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-brand-icon">💬</div>
          <div>
            <h1 className="auth-brand-title">WhatsApp</h1>
            <p className="auth-brand-sub">Web Clone</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="auth-tabs" role="tablist">
          <button
            id="tab-login"
            role="tab"
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => switchTab('login')}
          >
            Sign In
          </button>
          <button
            id="tab-register"
            role="tab"
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => switchTab('register')}
          >
            Create Account
          </button>
        </div>

        {/* Error banner */}
        {error && (
          <div className="auth-error" role="alert">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* ── LOGIN FORM ─────────────────────────────────────── */}
        {tab === 'login' && (
          <form id="login-form" className="auth-form" onSubmit={handleLogin} noValidate>
            <p className="auth-hint">Enter your name to sign in.</p>

            <div className="auth-field">
              <label htmlFor="login-identifier">Username</label>
              <input
                id="login-identifier"
                type="text"
                placeholder="e.g. Alice"
                value={identifier}
                onChange={(e) => setId(e.target.value)}
                autoFocus
                autoComplete="username"
                disabled={loading}
              />
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              className="auth-submit-btn"
              disabled={loading || !identifier.trim()}
            >
              {loading ? <span className="btn-spinner" /> : 'Sign In →'}
            </button>

            <p className="auth-switch-hint">
              New here?{' '}
              <button type="button" className="auth-link" onClick={() => switchTab('register')}>
                Create an account
              </button>
            </p>
          </form>
        )}

        {/* ── REGISTER FORM ──────────────────────────────────── */}
        {tab === 'register' && (
          <form id="register-form" className="auth-form" onSubmit={handleRegister} noValidate>
            <p className="auth-hint">Choose a unique username to get started.</p>

            <div className="auth-field">
              <label htmlFor="reg-username">
                Username <span className="required">*</span>
              </label>
              <input
                id="reg-username"
                type="text"
                placeholder="e.g. Alice"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                autoComplete="username"
                disabled={loading}
                minLength={2}
              />
            </div>

            {/* Live avatar preview */}
            {username.trim().length >= 1 && (
              <div className="auth-preview">
                <div className={`avatar ${avatarColor(username)}`} style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: '1rem' }}>
                  {username.trim()[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>{username.trim()}</div>
                </div>
              </div>
            )}

            <button
              id="register-submit-btn"
              type="submit"
              className="auth-submit-btn"
              disabled={loading || username.trim().length < 2}
            >
              {loading ? <span className="btn-spinner" /> : 'Create Account →'}
            </button>

            <p className="auth-switch-hint">
              Already have an account?{' '}
              <button type="button" className="auth-link" onClick={() => switchTab('login')}>
                Sign in
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthPage;
