import React, { useState } from 'react';

export default function Dashboard({ 
  user, 
  onSubmitRequest, 
  requests = [], 
  donors = [],
  notifications = [],
  onMarkNotificationRead,
  onCreateDonor,
  onUpdateDonor,
  onDeleteDonor,
  onUpdateRequestStatus,
  onLogout
}) {
  // Navigation State for Admin: 'donors', 'add_donor', 'requests'
  const [adminTab, setAdminTab] = useState('donors');

  // Submission State to Prevent Duplicates
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // ---------------- USER VIEW FORM STATES ----------------
  const [userRequestForm, setUserRequestForm] = useState({
    name: (user && user.name) || '',
    age: (user && user.age !== undefined && user.age !== null) ? String(user.age) : '',
    email: (user && user.email) || '',
    phone: (user && user.phone) || '',
    blood_type: 'O+',
    request_category: 'Donor',
    ailments: '',
    units: '1'
  });

  // ---------------- ADMIN VIEW FORM STATES ----------------
  const [adminDonorForm, setAdminDonorForm] = useState({
    name: '',
    age: '',
    email: '',
    phone: '',
    blood_type: 'O+',
    ailments: ''
  });

  // ---------------- EDITING STATE (ADMIN) ----------------
  const [editingDonor, setEditingDonor] = useState(null);

  // ---------------- ADMIN FILTER STATES ----------------
  const [donorFilterBlood, setDonorFilterBlood] = useState('All');
  const [requestFilterStatus, setRequestFilterStatus] = useState('All');

  // Date Formatter Helper ("12 Jun 2026, 2:22 PM")
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const parts = dateStr.split(' ');
      let cleanStr = dateStr;
      if (parts.length === 2) {
        cleanStr = parts[0] + 'T' + parts[1] + 'Z'; // Treat as UTC
      }
      
      const d = new Date(cleanStr);
      if (isNaN(d.getTime())) return dateStr;
      
      const options = { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric', 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      };
      return d.toLocaleDateString('en-US', options);
    } catch (e) {
      return dateStr;
    }
  };

  // User request form change handler
  const handleUserFormChange = (e) => {
    setUserRequestForm({ ...userRequestForm, [e.target.name]: e.target.value });
  };

  // Admin donor form change handler
  const handleAdminDonorChange = (e) => {
    setAdminDonorForm({ ...adminDonorForm, [e.target.name]: e.target.value });
  };

  // User form submission
  const handleUserFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const { name, age, email, phone, blood_type, request_category, ailments, units } = userRequestForm;

    // Validation
    if (!name || !age || !email || !phone) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
      setErrorMsg('Age must be a valid number between 18 and 65 for blood donation.');
      return;
    }

    if (!phone.match(/^\d{10}$/)) {
      setErrorMsg('Phone number must be exactly 10 digits.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitRequest({
        name,
        age: ageNum,
        email,
        phone,
        blood_type,
        request_category,
        ailments: ailments || '',
        units: request_category === 'Receiver' ? parseInt(units) || 1 : 1
      });

      setSuccessMsg('Request submitted successfully to the administrator!');
      // Reset form but keep name/email/phone profile fields
      setUserRequestForm(prev => ({
        ...prev,
        request_category: 'Donor',
        ailments: '',
        units: '1'
      }));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  // Admin add donor submission
  const handleAdminDonorSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const { name, age, email, phone, blood_type, ailments } = adminDonorForm;

    if (!name || !age || !email || !phone) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
      setErrorMsg('Age must be between 18 and 65.');
      return;
    }

    if (!phone.match(/^\d{10}$/)) {
      setErrorMsg('Phone number must be exactly 10 digits.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateDonor({
        name,
        age: ageNum,
        email,
        phone,
        blood_type,
        ailments: ailments || ''
      });

      setSuccessMsg(`Donor ${name} successfully added to the system.`);
      setAdminDonorForm({
        name: '',
        age: '',
        email: '',
        phone: '',
        blood_type: 'O+',
        ailments: ''
      });
      setAdminTab('donors');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to add donor.');
    } finally {
      setSubmitting(false);
    }
  };

  // Admin Edit Donor Submission
  const handleEditDonorSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const { id, name, age, email, phone, blood_type, ailments } = editingDonor;
    if (!name || !age || !email || !phone) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    setSubmitting(true);
    try {
      await onUpdateDonor(id, { name, age: parseInt(age), email, phone, blood_type, ailments });
      setSuccessMsg(`Donor ${name} updated successfully.`);
      setEditingDonor(null);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update donor details.');
    } finally {
      setSubmitting(false);
    }
  };

  // Admin Delete Donor
  const handleDeleteDonorClick = async (donorId, name) => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!window.confirm(`Are you sure you want to delete donor record for ${name}?`)) {
      return;
    }

    try {
      await onDeleteDonor(donorId);
      setSuccessMsg(`Donor ${name} record deleted successfully.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete donor.');
    }
  };

  // Admin Request Moderation Status Update
  const handleUpdateStatusClick = async (requestId, status) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await onUpdateRequestStatus(requestId, status);
      setSuccessMsg(`Request status set to ${status}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update status.');
    }
  };

  // Filter donor management list (Admin)
  const filteredDonors = donors.filter(d => donorFilterBlood === 'All' || d.blood_type === donorFilterBlood);

  // Filter requests list (Admin)
  const filteredRequests = requests.filter(r => requestFilterStatus === 'All' || r.status === requestFilterStatus);

  // Unread notifications count
  const unreadNotifications = notifications.filter(n => n.is_read === 0);

  // ---------------- RENDER ADMIN DASHBOARD VIEW ----------------
  if (user.role === 'admin') {
    return (
      <div className="container dashboard-layout">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', width: '100%' }}>
          <div>
            <h2 style={{ margin: 0 }}>Admin Control Panel</h2>
            <p style={{ margin: '5px 0 0 0', color: '#666666', fontSize: '14px' }}>
              Logged in as Administrator. Manage donors and moderate requests.
            </p>
          </div>
          {onLogout && (
            <button 
              className="btn btn-secondary" 
              onClick={onLogout} 
              style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              🚪 Logout
            </button>
          )}
        </div>

        {/* Admin Navigation */}
        <div style={{ display: 'flex', borderBottom: '2px solid #eeeeee', marginBottom: '25px', gap: '5px', flexWrap: 'wrap' }}>
          <button 
            className={`btn ${adminTab === 'donors' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => { setAdminTab('donors'); setErrorMsg(''); setSuccessMsg(''); setEditingDonor(null); }}
            style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, marginBottom: '-2px' }}
          >
            👥 View & Edit Donors
          </button>
          <button 
            className={`btn ${adminTab === 'add_donor' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => { setAdminTab('add_donor'); setErrorMsg(''); setSuccessMsg(''); setEditingDonor(null); }}
            style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, marginBottom: '-2px' }}
          >
            ✍️ Add Donor
          </button>
          <button 
            className={`btn ${adminTab === 'requests' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => { setAdminTab('requests'); setErrorMsg(''); setSuccessMsg(''); setEditingDonor(null); }}
            style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, marginBottom: '-2px' }}
          >
            📋 Moderate Requests
          </button>
        </div>

        {/* Banners */}
        {errorMsg && (
          <div className="notification-banner" style={{ backgroundColor: '#ffebee', color: '#c62828', border: '1px solid #c62828', marginBottom: '20px' }}>
            ⚠️ {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="notification-banner" style={{ backgroundColor: '#e8f5e9', color: '#2e7d32', border: '1px solid #2e7d32', marginBottom: '20px' }}>
            ✅ {successMsg}
          </div>
        )}

        {/* TAB 1: VIEW & EDIT DONORS */}
        {adminTab === 'donors' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ margin: 0 }}>Registered Donors</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <label className="form-label" style={{ margin: 0 }}>Filter Blood Group:</label>
                <select
                  className="form-control"
                  style={{ width: '130px' }}
                  value={donorFilterBlood}
                  onChange={(e) => setDonorFilterBlood(e.target.value)}
                >
                  <option value="All">All Groups</option>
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
            </div>

            {/* Editing Donor Inline Form */}
            {editingDonor && (
              <div className="card" style={{ backgroundColor: '#f9f9f9', border: '1px solid #d32f2f', marginBottom: '20px' }}>
                <h4 style={{ color: '#d32f2f', marginBottom: '15px' }}>Edit Donor Details: {editingDonor.name}</h4>
                <form onSubmit={handleEditDonorSubmit}>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editingDonor.name || ''}
                        onChange={(e) => setEditingDonor({ ...editingDonor, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Age *</label>
                      <input
                        type="number"
                        className="form-control"
                        value={editingDonor.age || ''}
                        onChange={(e) => setEditingDonor({ ...editingDonor, age: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Email ID *</label>
                      <input
                        type="email"
                        className="form-control"
                        value={editingDonor.email || ''}
                        onChange={(e) => setEditingDonor({ ...editingDonor, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone number *</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={editingDonor.phone || ''}
                        onChange={(e) => setEditingDonor({ ...editingDonor, phone: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Blood type *</label>
                      <select
                        className="form-control"
                        value={editingDonor.blood_type || 'O+'}
                        onChange={(e) => setEditingDonor({ ...editingDonor, blood_type: e.target.value })}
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
                      <label className="form-label">Pre defined ailments, if any</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editingDonor.ailments || ''}
                        onChange={(e) => setEditingDonor({ ...editingDonor, ailments: e.target.value })}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      Save Changes
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditingDonor(null)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {filteredDonors.length === 0 ? (
              <p style={{ margin: 0, padding: '20px 0', color: '#666666', textAlign: 'center' }}>No donors found matching the query.</p>
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Age</th>
                      <th>Email ID</th>
                      <th>Mobile Number</th>
                      <th>Blood Group</th>
                      <th>Ailments</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDonors.map(donor => (
                      <tr key={donor.id}>
                        <td><strong style={{ fontWeight: 'bold' }}>{donor.name}</strong></td>
                        <td>{donor.age}</td>
                        <td>{donor.email}</td>
                        <td>{donor.phone}</td>
                        <td>
                          <div className="badge badge-approved">{donor.blood_type}</div>
                        </td>
                        <td>{donor.ailments || 'None'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                              onClick={() => setEditingDonor(donor)}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn btn-primary" 
                              style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#c62828', borderColor: '#c62828' }}
                              onClick={() => handleDeleteDonorClick(donor.id, donor.name)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ADD DONOR FORM */}
        {adminTab === 'add_donor' && (
          <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '15px' }}>Add Donor to Blood Bank</h3>
            <form onSubmit={handleAdminDonorSubmit}>
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={adminDonorForm.name}
                  onChange={handleAdminDonorChange}
                  required
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Age *</label>
                  <input
                    type="number"
                    name="age"
                    className="form-control"
                    value={adminDonorForm.age}
                    onChange={handleAdminDonorChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Blood type *</label>
                  <select
                    name="blood_type"
                    className="form-control"
                    value={adminDonorForm.blood_type}
                    onChange={handleAdminDonorChange}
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
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Email ID *</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={adminDonorForm.email}
                    onChange={handleAdminDonorChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone number *</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    value={adminDonorForm.phone}
                    onChange={handleAdminDonorChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label">Pre defined ailments, if any</label>
                <input
                  type="text"
                  name="ailments"
                  className="form-control"
                  value={adminDonorForm.ailments}
                  onChange={handleAdminDonorChange}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', padding: '10px' }}
                disabled={submitting}
              >
                {submitting ? 'Adding Donor...' : 'Add Donor'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: MODERATE REQUESTS */}
        {adminTab === 'requests' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ margin: 0 }}>Blood Donation & Receiver Requests</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <label className="form-label" style={{ margin: 0 }}>Status:</label>
                <select
                  className="form-control"
                  style={{ width: '130px' }}
                  value={requestFilterStatus}
                  onChange={(e) => setRequestFilterStatus(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <p style={{ margin: 0, padding: '20px 0', color: '#666666', textAlign: 'center' }}>No requests matching status filter.</p>
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Applicant Name</th>
                      <th>Age</th>
                      <th>Category</th>
                      <th>Blood Group</th>
                      <th>Phone</th>
                      <th>Units</th>
                      <th>Ailments</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map(req => (
                      <tr key={req.id}>
                        <td>{formatDate(req.created_at)}</td>
                        <td><strong style={{ fontWeight: 'bold' }}>{req.name}</strong></td>
                        <td>{req.age}</td>
                        <td>{req.request_category}</td>
                        <td>
                          <div className="badge badge-approved" style={{ backgroundColor: '#eeeeee', color: '#333333' }}>{req.blood_type}</div>
                        </td>
                        <td>{req.phone}</td>
                        <td>{req.request_category === 'Receiver' ? req.units : '-'}</td>
                        <td>{req.ailments || 'None'}</td>
                        <td>
                          <div className={`badge ${
                            req.status === 'Approved' ? 'badge-approved' : 
                            req.status === 'Rejected' ? 'badge-rejected' : 
                            req.status === 'Completed' ? 'badge-approved' : 'badge-pending'
                          }`} style={{
                            backgroundColor: req.status === 'Completed' ? '#d4edda' : '',
                            color: req.status === 'Completed' ? '#155724' : ''
                          }}>
                            {req.status}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            {req.status === 'Pending' && (
                              <>
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: '#e8f5e9', color: '#2e7d32', borderColor: '#2e7d32' }}
                                  onClick={() => handleUpdateStatusClick(req.id, 'Approved')}
                                >
                                  Approve
                                </button>
                                <button 
                                  className="btn btn-primary" 
                                  style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: '#ffebee', color: '#c62828', borderColor: '#c62828' }}
                                  onClick={() => handleUpdateStatusClick(req.id, 'Rejected')}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {req.status === 'Approved' && (
                              <>
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: '#e3f2fd', color: '#1565c0', borderColor: '#1565c0' }}
                                  onClick={() => handleUpdateStatusClick(req.id, 'Completed')}
                                >
                                  Complete
                                </button>
                                <button 
                                  className="btn btn-primary" 
                                  style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: '#ffebee', color: '#c62828', borderColor: '#c62828' }}
                                  onClick={() => handleUpdateStatusClick(req.id, 'Rejected')}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {(req.status === 'Rejected' || req.status === 'Completed') && (
                              <div style={{ fontSize: '11px', color: '#888888', fontStyle: 'italic', padding: '4px' }}>
                                Locked
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ---------------- RENDER USER VIEW (DONOR DASHBOARD) ----------------
  return (
    <div className="container" style={{ padding: '20px 0' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Donor Dashboard</h2>
          <p style={{ margin: '5px 0 0 0', color: '#666666', fontSize: '14px' }}>
            Welcome back, <strong>{user.name}</strong>. Submit blood requests or view available donors.
          </p>
        </div>
        {onLogout && (
          <button 
            className="btn btn-secondary" 
            onClick={onLogout} 
            style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            🚪 Logout
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '25px' }} className="grid-2">
        
        {/* LEFT COLUMN: Sidebar Request Form */}
        <div className="card" style={{ height: 'fit-content', padding: '15px' }}>
          <h3 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>Request Form</h3>
          
          {errorMsg && (
            <div className="notification-banner" style={{ backgroundColor: '#ffebee', color: '#c62828', border: '1px solid #c62828', padding: '8px', fontSize: '12px', marginBottom: '10px' }}>
              ⚠️ {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="notification-banner" style={{ backgroundColor: '#e8f5e9', color: '#2e7d32', border: '1px solid #2e7d32', padding: '8px', fontSize: '12px', marginBottom: '10px' }}>
              ✅ {successMsg}
            </div>
          )}

          <form onSubmit={handleUserFormSubmit}>
            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                style={{ padding: '6px 8px', fontSize: '13px' }}
                value={userRequestForm.name}
                onChange={handleUserFormChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>Age (18-65) *</label>
              <input
                type="number"
                name="age"
                className="form-control"
                style={{ padding: '6px 8px', fontSize: '13px' }}
                value={userRequestForm.age}
                onChange={handleUserFormChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>Email ID *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                style={{ padding: '6px 8px', fontSize: '13px' }}
                value={userRequestForm.email}
                onChange={handleUserFormChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>Phone number *</label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                style={{ padding: '6px 8px', fontSize: '13px' }}
                value={userRequestForm.phone}
                onChange={handleUserFormChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>Blood type requested or donating *</label>
              <select
                name="blood_type"
                className="form-control"
                style={{ padding: '6px 8px', fontSize: '13px' }}
                value={userRequestForm.blood_type}
                onChange={handleUserFormChange}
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

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>Request Category *</label>
              <select
                name="request_category"
                className="form-control"
                style={{ padding: '6px 8px', fontSize: '13px' }}
                value={userRequestForm.request_category}
                onChange={handleUserFormChange}
              >
                <option value="Donor">Donor</option>
                <option value="Receiver">Receiver</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>Pre defined ailments, if any</label>
              <input
                type="text"
                name="ailments"
                className="form-control"
                style={{ padding: '6px 8px', fontSize: '13px' }}
                value={userRequestForm.ailments}
                onChange={handleUserFormChange}
              />
            </div>

            {userRequestForm.request_category === 'Receiver' && (
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label className="form-label" style={{ fontSize: '12px', marginBottom: '3px' }}>No: of units of blood required, if receiver *</label>
                <input
                  type="number"
                  name="units"
                  className="form-control"
                  style={{ padding: '6px 8px', fontSize: '13px' }}
                  value={userRequestForm.units}
                  onChange={handleUserFormChange}
                  min="1"
                  required
                />
              </div>
            )}

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '8px', fontSize: '13px' }}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Notifications Panel & Donors List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* USER VIEW: Notifications Center */}
          <div className="card">
            <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>
              Request Status Notifications ({unreadNotifications.length})
            </h3>
            {notifications.length === 0 ? (
              <p style={{ margin: 0, fontSize: '13px', color: '#666666' }}>No notifications received.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                {notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    style={{ 
                      padding: '10px', 
                      backgroundColor: notif.is_read ? '#f9f9f9' : '#fff3e0', 
                      border: `1px solid ${notif.is_read ? '#eeeeee' : '#ffe0b2'}`,
                      borderRadius: '4px',
                      fontSize: '13px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div>{notif.message}</div>
                      <small style={{ color: '#888888', fontSize: '10px' }}>{formatDate(notif.created_at)}</small>
                    </div>
                    {notif.is_read === 0 && (
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '2px 6px', fontSize: '10px' }}
                        onClick={() => onMarkNotificationRead(notif.id)}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* USER VIEW: My Requests History */}
          <div className="card">
            <h3 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>Your Blood Requests</h3>
            {requests.length === 0 ? (
              <p style={{ margin: 0, color: '#666666', fontSize: '13px' }}>You haven't submitted any donor or receiver requests yet.</p>
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Blood Group</th>
                      <th>Units</th>
                      <th>Ailments</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map(req => (
                      <tr key={req.id}>
                        <td>{formatDate(req.created_at)}</td>
                        <td>
                          <span style={{ 
                            fontWeight: '700', 
                            color: req.request_category === 'Donor' ? '#2e7d32' : '#1565c0',
                            fontSize: '13px'
                          }}>
                            {req.request_category}
                          </span>
                        </td>
                        <td>
                          <div className="badge" style={{ backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' }}>
                            {req.blood_type}
                          </div>
                        </td>
                        <td>{req.request_category === 'Receiver' ? req.units : '-'}</td>
                        <td>{req.ailments || 'None'}</td>
                        <td>
                          <div className={`badge ${
                            req.status === 'Approved' ? 'badge-approved' : 
                            req.status === 'Rejected' ? 'badge-rejected' : 
                            req.status === 'Completed' ? 'badge-approved' : 'badge-pending'
                          }`} style={{
                            backgroundColor: req.status === 'Completed' ? '#e8f5e9' : '',
                            color: req.status === 'Completed' ? '#2e7d32' : '',
                            border: req.status === 'Completed' ? '1px solid #a7f3d0' : ''
                          }}>
                            {req.status}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* USER VIEW: Available Donors Table */}
          <div className="card">
            <h3 style={{ margin: '0 0 15px 0', fontSize: '18px' }}>Available Blood Donors</h3>
            {donors.length === 0 ? (
              <p style={{ margin: 0, color: '#666666', fontSize: '13px' }}>No active donors found in directory.</p>
            ) : (
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Blood Group</th>
                      <th>Email ID</th>
                      <th>Mobile Number</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donors.map(donor => (
                      <tr key={donor.id}>
                        <td><strong style={{ fontWeight: 'bold' }}>{donor.name}</strong></td>
                        <td>
                          <div className="badge badge-approved" style={{ fontSize: '13px' }}>{donor.blood_type}</div>
                        </td>
                        <td>{donor.email}</td>
                        <td><strong style={{ fontWeight: 'bold' }}>{donor.phone}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
