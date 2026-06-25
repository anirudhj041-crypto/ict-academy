import React, { useState } from 'react';

export default function Signup({ onSignup, setPage }) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    email: '',
    phone: '',
    blood_type: 'O+',
    ailments: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, age, email, phone, blood_type, password } = formData;

    if (!name || !age || !email || !phone || !blood_type || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setError('');
      await onSignup(formData);
    } catch (err) {
      setError(err.message || 'An error occurred during registration.');
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card" style={{ maxWidth: '450px' }}>
        <div className="auth-header">
          <h2>Create Account</h2>
          <p>Register as a blood donor or receiver</p>
        </div>

        {error && (
          <div className="notification-banner" style={{ border: '1px solid #c62828', backgroundColor: '#ffebee', color: '#c62828' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Age *</label>
            <input
              type="number"
              name="age"
              className="form-control"
              value={formData.age}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Blood Type *</label>
            <select
              name="blood_type"
              className="form-control"
              value={formData.blood_type}
              onChange={handleChange}
            >
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Pre-existing Ailments (if any)</label>
            <input
              type="text"
              name="ailments"
              className="form-control"
              value={formData.ailments}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '10px' }}
          >
            Register
          </button>
        </form>

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
          Already have an account?{' '}
          <a
            style={{ color: '#d32f2f', fontWeight: 'bold', cursor: 'pointer' }}
            onClick={() => setPage('login')}
          >
            Sign In
          </a>
        </div>
      </div>
    </div>
  );
}
