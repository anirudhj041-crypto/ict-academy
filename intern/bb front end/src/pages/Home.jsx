import React from 'react';

export default function Home({ setPage, user }) {
  // Blood compatibility data for reference widget
  const compatibilityList = [
    { type: 'O-', canGive: 'Everyone (Universal)', canReceive: 'O-' },
    { type: 'O+', canGive: 'O+, A+, B+, AB+', canReceive: 'O+, O-' },
    { type: 'A-', canGive: 'A-, A+, AB-, AB+', canReceive: 'A-, O-' },
    { type: 'A+', canGive: 'A+, AB+', canReceive: 'A+, A-, O+, O-' },
    { type: 'B-', canGive: 'B-, B+, AB-, AB+', canReceive: 'B-, O-' },
    { type: 'B+', canGive: 'B+, AB+', canReceive: 'B+, B-, O+, O-' },
    { type: 'AB-', canGive: 'AB-, AB+', canReceive: 'AB-, A-, B-, O-' },
    { type: 'AB+', canGive: 'AB+ only (Receiver Universal)', canReceive: 'Everyone' }
  ];

  return (
    <div className="hero-gradient" style={{ minHeight: 'calc(100vh - 71px)', paddingBottom: '60px' }}>
      <div className="container animate-fade-in">
        
        {/* Hero Section */}
        <div className="hero-section" style={{ padding: '60px 0 40px 0' }}>
          <span style={{ 
            backgroundColor: '#ffebee', 
            color: '#d32f2f', 
            padding: '6px 16px', 
            borderRadius: '99px', 
            fontSize: '14px', 
            fontWeight: '700', 
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '20px'
          }}>
            ❤️ Emergency Connection Portal
          </span>
          <h1 className="gradient-text" style={{ fontSize: '48px', lineHeight: '1.2', marginBottom: '20px' }}>
            Donate Blood, Save a Life Today
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '640px', margin: '0 auto 35px auto', lineHeight: '1.6' }}>
            Welcome to BloodSync. Our portal connects blood donors with receivers in real-time. Register as a donor or submit a request to find matching blood groups instantly.
          </p>

          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {user ? (
              <button 
                className="btn btn-primary"
                onClick={() => setPage('dashboard')}
                style={{ padding: '12px 28px', fontSize: '15px' }}
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button 
                  className="btn btn-primary" 
                  onClick={() => setPage('signup')}
                  style={{ padding: '12px 28px', fontSize: '15px' }}
                >
                  Register as Donor
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setPage('login')}
                  style={{ padding: '12px 28px', fontSize: '15px' }}
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </div>

        {/* Statistical Banner */}
        <div className="stats-grid">
          <div className="stats-card">
            <div className="stats-number">1,250+</div>
            <div className="stats-label">Registered Donors</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">480+</div>
            <div className="stats-label">Successful Matches</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">15 min</div>
            <div className="stats-label">Average Match Time</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">100%</div>
            <div className="stats-label">Safe & Moderated</div>
          </div>
        </div>

        {/* Features Grid */}
        <div style={{ textAlign: 'center', marginTop: '60px' }}>
          <h2>How BloodSync Helps You</h2>
          <p style={{ color: 'var(--text-secondary)' }}>An intelligent platform designed to bridge the gap in medical emergencies.</p>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Real-time Connection</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
                Submit your donor or receiver request in seconds. Our system lists donor availability instantly for rapid matching.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Secure Moderation</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
                Every single request is moderated by authorized administrators to verify conditions, ensuring database cleanliness.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Instant Notifications</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
                Receive immediate on-dashboard status updates when your request is approved, rejected, or completed by the admin.
              </p>
            </div>
          </div>
        </div>

        {/* Compatibility Chart Section */}
        <div className="compatibility-card">
          <h3 style={{ margin: '0 0 10px 0', fontSize: '22px', color: 'var(--text-primary)' }}>Blood Group Compatibility Reference</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
            Understanding compatibility is crucial. Below is a quick guide to who you can receive from and who you can donate to.
          </p>

          <div className="compatibility-grid">
            {compatibilityList.map((item) => (
              <div className="compatibility-item" key={item.type}>
                <div className="blood-type-badge">{item.type}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                  <strong>Give to:</strong>
                  <div style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} title={item.canGive}>
                    {item.canGive}
                  </div>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  <strong>Receive from:</strong>
                  <div style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} title={item.canReceive}>
                    {item.canReceive}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
