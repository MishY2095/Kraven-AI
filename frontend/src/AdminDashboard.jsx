import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalPasswords: 0,
    strongPasswords: 0,
    weakPasswords: 0,
    compromisedPasswords: 0
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useAuth();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      // Simulate loading stats - in a real app, this would come from your backend
      const mockStats = {
        totalPasswords: 0,
        strongPasswords: 0,
        weakPasswords: 0,
        compromisedPasswords: 0
      };
      setStats(mockStats);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading">Loading admin data...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Admin Dashboard</h1>
          <div className="header-actions">
            <button 
              className="back-btn"
              onClick={() => navigate('/')}
            >
              🏠 Home
            </button>
            <button 
              className="logout-btn"
              onClick={handleLogout}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Passwords</h3>
          <div className="stat-value">{stats.totalPasswords}</div>
        </div>
        <div className="stat-card">
          <h3>Strong Passwords</h3>
          <div className="stat-value">{stats.strongPasswords}</div>
        </div>
        <div className="stat-card">
          <h3>Weak Passwords</h3>
          <div className="stat-value">{stats.weakPasswords}</div>
        </div>
        <div className="stat-card">
          <h3>Compromised</h3>
          <div className="stat-value">{stats.compromisedPasswords}</div>
        </div>
      </div>

      <div className="admin-content">
        <div className="info-section">
          <h2>System Information</h2>
          <div className="info-grid">
            <div className="info-card">
              <h3>Authentication</h3>
              <p>Authentication has been removed. The app now works without user accounts.</p>
            </div>
            <div className="info-card">
              <h3>Password Storage</h3>
              <p>Passwords are stored locally in the browser. No data is sent to external servers.</p>
            </div>
            <div className="info-card">
              <h3>Security</h3>
              <p>All password analysis is performed locally for maximum privacy and security.</p>
            </div>
          </div>
        </div>

        <div className="features-section">
          <h2>Available Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>Password Analysis</h3>
              <p>Real-time password strength analysis with detailed metrics</p>
            </div>
            <div className="feature-card">
              <h3>Breach Detection</h3>
              <p>Check if passwords have been found in known data breaches</p>
            </div>
            <div className="feature-card">
              <h3>Vulnerability Assessment</h3>
              <p>Comprehensive vulnerability analysis and attack simulation</p>
            </div>
            <div className="feature-card">
              <h3>ML-Powered Insights</h3>
              <p>Advanced machine learning analysis for password security</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;