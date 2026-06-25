import React from 'react';

export default function Navbar({ user, onLogout, page, setPage }) {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="logo" style={{ cursor: 'pointer' }} onClick={() => setPage('home')}>
          🩸 BloodSync
        </div>

        <div className="nav-links">
          <a 
            className={`nav-link ${page === 'home' ? 'active' : ''}`}
            onClick={() => setPage('home')}
            style={{ cursor: 'pointer' }}
          >
            Home
          </a>

          {user && (
            <a 
              className={`nav-link ${page === 'dashboard' ? 'active' : ''}`}
              onClick={() => setPage('dashboard')}
              style={{ cursor: 'pointer' }}
            >
              Dashboard
            </a>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ textAlign: 'right', fontSize: '14px' }}>
                <strong style={{ fontWeight: 'bold' }}>{user.name}</strong>
              </div>
              <button className="btn btn-secondary" onClick={onLogout} style={{ padding: '5px 10px' }}>
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setPage('login')}>Log In</button>
              <button className="btn btn-primary" onClick={() => setPage('signup')}>Sign Up</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
