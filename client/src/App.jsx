import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AuthPage from './components/AuthPage';
import ChatPage from './pages/ChatPage';
import { getMe } from './services/api';

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // On mount, check if token exists and fetch user profile
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('wa_token');
      if (token) {
        try {
          const { data } = await getMe();
          setCurrentUser(data);
        } catch (error) {
          console.error("Token invalid or expired", error);
          localStorage.removeItem('wa_token');
          setCurrentUser(null);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const handleAuthSuccess = (data) => {
    // data contains { _id, username, token }
    localStorage.setItem('wa_token', data.token);
    setCurrentUser({ _id: data._id, username: data.username });
    navigate('/chat');
  };

  const handleLogout = () => {
    localStorage.removeItem('wa_token');
    setCurrentUser(null);
    navigate('/');
  };

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-deep)' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          currentUser
            ? <Navigate to="/chat" replace />
            : <AuthPage onAuthSuccess={handleAuthSuccess} />
        }
      />
      <Route
        path="/chat"
        element={
          currentUser
            ? <ChatPage currentUser={currentUser} onLogout={handleLogout} />
            : <Navigate to="/" replace />
        }
      />
      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
