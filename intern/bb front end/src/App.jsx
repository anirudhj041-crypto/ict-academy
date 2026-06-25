import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState('home');
  const [isLoading, setIsLoading] = useState(true);

  // Fetch helper to load donors, requests, and notifications
  const fetchData = async (jwtToken) => {
    try {
      const headers = { 'Authorization': `Bearer ${jwtToken}` };

      // Fetch active donors list
      const donorsRes = await fetch('http://127.0.0.1:5000/api/donors', { headers });
      if (donorsRes.ok) {
        const donorsData = await donorsRes.json();
        setDonors(donorsData);
      }

      // Fetch requests
      const requestsRes = await fetch('http://127.0.0.1:5000/api/requests', { headers });
      if (requestsRes.ok) {
        const requestsData = await requestsRes.json();
        setRequests(requestsData);
      }

      // Fetch user notifications
      const notificationsRes = await fetch('http://127.0.0.1:5000/api/notifications', { headers });
      if (notificationsRes.ok) {
        const notificationsData = await notificationsRes.json();
        setNotifications(notificationsData);
      }
    } catch (err) {
      console.error('Error loading data from API:', err);
    }
  };

  // Initialize and check credentials on load
  useEffect(() => {
    const initApp = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const profileRes = await fetch('http://127.0.0.1:5000/api/auth/me', {
            headers: { 'Authorization': `Bearer ${storedToken}` }
          });
          
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            setUser(profileData);
            setToken(storedToken);
            await fetchData(storedToken);
          } else {
            handleLogout();
          }
        } catch (err) {
          console.error('Failed to authenticate token:', err);
          handleLogout();
        }
      }
      setIsLoading(false);
    };
    initApp();
  }, []);

  const handleLogin = async (email, password) => {
    const res = await fetch('http://127.0.0.1:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Login failed.');
    }

    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);

    await fetchData(data.token);
    setPage('dashboard');
    return { success: true };
  };

  const handleSignup = async (signUpData) => {
    const res = await fetch('http://127.0.0.1:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: signUpData.name,
        age: parseInt(signUpData.age) || 25,
        email: signUpData.email,
        phone: signUpData.phone,
        blood_type: signUpData.blood_type,
        ailments: signUpData.ailments || '',
        password: signUpData.password
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Registration failed.');
    }

    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);

    await fetchData(data.token);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setDonors([]);
    setRequests([]);
    setNotifications([]);
    setPage('home');
  };

  const handleCreateRequest = async (requestForm) => {
    const res = await fetch('http://127.0.0.1:5000/api/requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: requestForm.name,
        age: parseInt(requestForm.age) || user.age || 25,
        email: requestForm.email || user.email,
        phone: requestForm.phone,
        blood_type: requestForm.blood_type,
        request_category: requestForm.request_category,
        ailments: requestForm.ailments || '',
        units: parseInt(requestForm.units) || 1
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to submit request.');
    }

    await fetchData(token);
  };

  const handleCreateDonor = async (donorData) => {
    const res = await fetch('http://127.0.0.1:5000/api/donors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(donorData)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to add donor.');
    }

    await fetchData(token);
  };

  const handleUpdateDonor = async (donorId, donorData) => {
    const res = await fetch(`http://127.0.0.1:5000/api/donors/${donorId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(donorData)
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to update donor.');
    }

    await fetchData(token);
  };

  const handleDeleteDonor = async (donorId) => {
    const res = await fetch(`http://127.0.0.1:5000/api/donors/${donorId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to delete donor.');
    }

    await fetchData(token);
  };

  const handleUpdateRequestStatus = async (requestId, newStatus) => {
    const res = await fetch(`http://127.0.0.1:5000/api/requests/${requestId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to update request status.');
    }

    await fetchData(token);
  };

  const handleMarkNotificationRead = async (notificationId) => {
    const res = await fetch(`http://127.0.0.1:5000/api/notifications/${notificationId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.ok) {
      await fetchData(token);
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <Home setPage={setPage} user={user} />;
      case 'login':
        return <Login onLogin={handleLogin} setPage={setPage} />;
      case 'signup':
        return <Signup onSignup={handleSignup} setPage={setPage} />;
      case 'dashboard':
        return user ? (
          <Dashboard 
            user={user} 
            onSubmitRequest={handleCreateRequest}
            requests={requests}
            donors={donors}
            notifications={notifications}
            onMarkNotificationRead={handleMarkNotificationRead}
            onCreateDonor={handleCreateDonor}
            onUpdateDonor={handleUpdateDonor}
            onDeleteDonor={handleDeleteDonor}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            onLogout={handleLogout}
          />
        ) : (
          <Home setPage={setPage} user={user} />
        );
      default:
        return <Home setPage={setPage} user={user} />;
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif' }}>
        <h3>Loading BloodSync...</h3>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        page={page}
        setPage={setPage}
      />
      <main style={{ flex: 1 }}>
        {renderPage()}
      </main>
    </div>
  );
}
