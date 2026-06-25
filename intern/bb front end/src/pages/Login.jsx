import React, { useState } from 'react';

export default function Login({ onLogin, setPage }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setError('');
      await onLogin(email, password);
    } catch (err) {
      setError(err.message || 'An error occurred during sign in.');
    }
  };

  return (
    <div className="auth-split-container">
      {/* Left visual panel */}
      <div className="auth-split-visual">
        <svg width="80" height="80" fill="currentColor" viewBox="0 0 24 24" style={{ color: '#ffffff', marginBottom: '20px' }}>
          <path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z" />
        </svg>
        <h1>BloodSync</h1>
        <p>
          Join our network of donors and healthcare providers. Keep track of donations, check compatibility instantly, and save lives in your community.
        </p>
      </div>

      {/* Right form panel */}
      <div className="auth-split-form">
        <div className="auth-split-form-content">
          <div style={{ marginBottom: '30px' }}>
            <h2 style={{ marginBottom: '5px', fontSize: '26px' }}>Welcome Back</h2>
            <p style={{ margin: 0, color: '#666666', fontSize: '14px', marginBottom: '12px' }}>
              Log in to manage your blood requests and profile.
            </p>
            <div style={{ 
              padding: '10px 14px', 
              backgroundColor: '#fff5f5', 
              border: '1px dashed #f87171', 
              borderRadius: '8px',
              fontSize: '13px',
              color: '#991b1b',
              lineHeight: '1.5'
            }}>
              💡 <strong>Predefined Admin Login:</strong><br />
              Email: <code style={{ userSelect: 'all' }}>admin@bloodbank.com</code><br />
              Password: <code style={{ userSelect: 'all' }}>adminpassword123</code>
            </div>
          </div>

          {error && (
            <div className="notification-banner" style={{ border: '1px solid #c62828', backgroundColor: '#ffebee', color: '#c62828' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="form-icon-group">
                <div className="form-input-icon">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '25px' }}>
              <label className="form-label">Password</label>
              <div className="form-icon-group">
                <div className="form-input-icon">
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                </div>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px' }}
            >
              Log In
            </button>
          </form>

          <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '14px' }}>
            Don't have an account?{' '}
            <a
              style={{ color: '#d32f2f', fontWeight: 'bold', cursor: 'pointer' }}
              onClick={() => setPage('signup')}
            >
              Sign Up
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
