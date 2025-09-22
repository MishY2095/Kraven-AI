import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { pwnedPassword } from 'hibp';
import './PasswordHealthDashboard.css';

const PasswordHealthDashboard = () => {
  console.log('PasswordHealthDashboard component rendered');
  
  const [passwords, setPasswords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [newPassword, setNewPassword] = useState({
    service: '',
    username: '',
    password: '',
    notes: ''
  });
  const navigate = useNavigate();
  const { signOut } = useAuth();

  // Password analysis function
  const analyzePassword = async (password) => {
    if (!password) return { strength_score: 0, strength_category: 'Empty', suggestions: [] };
    
    let score = 0;
    const suggestions = [];
    
    // Length check
    if (password.length >= 12) score += 3;
    else if (password.length >= 8) score += 2;
    else if (password.length >= 6) score += 1;
    else suggestions.push('Use at least 8 characters');
    
    // Character variety
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    
    if (hasUpper) score += 1;
    else suggestions.push('Add uppercase letters');
    
    if (hasLower) score += 1;
    else suggestions.push('Add lowercase letters');
    
    if (hasNumber) score += 1;
    else suggestions.push('Add numbers');
    
    if (hasSpecial) score += 1;
    else suggestions.push('Add special characters');
    
    // Pattern checks
    if (/(.)\1{2,}/.test(password)) {
      score -= 2;
      suggestions.push('Avoid repeating characters');
    }
    
    if (/123|abc|qwerty/i.test(password)) {
      score -= 2;
      suggestions.push('Avoid common patterns');
    }
    
    // Determine category
    let category = 'Very Weak';
    if (score >= 8) category = 'Very Strong';
    else if (score >= 6) category = 'Strong';
    else if (score >= 4) category = 'Moderate';
    else if (score >= 2) category = 'Weak';
    
    return {
      strength_score: Math.max(0, Math.min(10, score)),
      strength_category: category,
      suggestions
    };
  };

  // Check if password is pwned
  const checkPwned = async (password) => {
    try {
      const count = await pwnedPassword(password);
      return count > 0;
    } catch (error) {
      console.error('Error checking pwned status:', error);
      return false;
    }
  };

  // Calculate days to change password based on strength
  const calculateDaysToChange = (strengthScore) => {
    if (strengthScore >= 8) return 90;
    if (strengthScore >= 6) return 60;
    if (strengthScore >= 4) return 30;
    return 7;
  };

  // Add new password
  const handleAddPassword = async () => {
    if (!newPassword.service || !newPassword.password) {
      setError('Please fill in service and password');
      return;
    }

    try {
      const analysis = await analyzePassword(newPassword.password);
      const isPwned = await checkPwned(newPassword.password);
      
      const passwordData = {
        ...newPassword,
        id: Date.now().toString(),
        analysis,
        isPwned,
        daysToChange: calculateDaysToChange(analysis.strength_score),
        createdAt: new Date().toISOString()
      };

      setPasswords(prev => [...prev, passwordData]);
      setNewPassword({ service: '', username: '', password: '', notes: '' });
      setShowAddPassword(false);
      setError(null);
    } catch (err) {
      setError('Failed to add password');
      console.error('Error adding password:', err);
    }
  };

  // Delete password
  const handleDeletePassword = (id) => {
    setPasswords(prev => prev.filter(pwd => pwd.id !== id));
  };

  // Calculate statistics
  const stats = {
    total: passwords.length,
    strong: passwords.filter(p => p.analysis.strength_score >= 6).length,
    weak: passwords.filter(p => p.analysis.strength_score < 4).length,
    pwned: passwords.filter(p => p.isPwned).length,
    needChange: passwords.filter(p => p.daysToChange <= 7).length
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="password-health-dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="dashboard-title">
              <span className="title-icon">🔐</span>
              Password Health Dashboard
            </h1>
            <p className="dashboard-subtitle">Secure your digital life with strong passwords</p>
          </div>
          <div className="header-actions">
            <button 
              className="add-password-btn"
              onClick={() => setShowAddPassword(true)}
            >
              <span className="btn-icon">➕</span>
              Add Password
            </button>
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

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card total-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Passwords</h3>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-description">Passwords stored</div>
          </div>
        </div>
        <div className="stat-card strong-card">
          <div className="stat-icon">💪</div>
          <div className="stat-content">
            <h3>Strong Passwords</h3>
            <div className="stat-value">{stats.strong}</div>
            <div className="stat-description">Secure passwords</div>
          </div>
        </div>
        <div className="stat-card weak-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Weak Passwords</h3>
            <div className="stat-value">{stats.weak}</div>
            <div className="stat-description">Need improvement</div>
          </div>
        </div>
        <div className="stat-card compromised-card">
          <div className="stat-icon">🚨</div>
          <div className="stat-content">
            <h3>Compromised</h3>
            <div className="stat-value">{stats.pwned}</div>
            <div className="stat-description">Found in breaches</div>
          </div>
        </div>
        <div className="stat-card change-card">
          <div className="stat-icon">🔄</div>
          <div className="stat-content">
            <h3>Need Change</h3>
            <div className="stat-value">{stats.needChange}</div>
            <div className="stat-description">Require update</div>
          </div>
        </div>
      </div>

      {/* Add Password Modal */}
      {showAddPassword && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add New Password</h2>
              <button 
                className="close-btn"
                onClick={() => setShowAddPassword(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Service/Website</label>
                <input
                  type="text"
                  value={newPassword.service}
                  onChange={(e) => setNewPassword(prev => ({ ...prev, service: e.target.value }))}
                  placeholder="e.g., Gmail, Facebook"
                />
              </div>
              <div className="form-group">
                <label>Username/Email</label>
                <input
                  type="text"
                  value={newPassword.username}
                  onChange={(e) => setNewPassword(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="Your username or email"
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={newPassword.password}
                  onChange={(e) => setNewPassword(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter password"
                />
              </div>
              <div className="form-group">
                <label>Notes (Optional)</label>
                <textarea
                  value={newPassword.notes}
                  onChange={(e) => setNewPassword(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes"
                  rows="3"
                />
              </div>
              {error && <div className="error-message">{error}</div>}
            </div>
            <div className="modal-footer">
              <button 
                className="cancel-btn"
                onClick={() => setShowAddPassword(false)}
              >
                Cancel
              </button>
              <button 
                className="save-btn"
                onClick={handleAddPassword}
              >
                Save Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Passwords List */}
      <div className="passwords-section">
        <div className="section-header">
          <h2 className="section-title">
            <span className="section-icon">🔑</span>
            Your Passwords
          </h2>
          <div className="section-stats">
            <span className="password-count">{passwords.length} passwords</span>
          </div>
        </div>
        
        {isLoading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading passwords...</p>
          </div>
        ) : passwords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔐</div>
            <h3>No passwords yet</h3>
            <p>Start securing your accounts by adding your first password</p>
            <button 
              className="cta-button"
              onClick={() => setShowAddPassword(true)}
            >
              <span className="btn-icon">➕</span>
              Add Your First Password
            </button>
          </div>
        ) : (
          <div className="passwords-grid">
            {passwords.map((pwd) => (
              <div key={pwd.id} className={`password-card ${pwd.analysis.strength_category.toLowerCase().replace(' ', '-')}`}>
                <div className="password-header">
                  <div className="service-info">
                    <div className="service-icon">🌐</div>
                    <h3>{pwd.service}</h3>
                  </div>
                  <div className="password-actions">
                    <button 
                      className="action-btn edit-btn"
                      title="Edit password"
                    >
                      ✏️
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={() => handleDeletePassword(pwd.id)}
                      title="Delete password"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="password-details">
                  <div className="detail-row">
                    <span className="detail-label">👤 Username:</span>
                    <span className="detail-value">{pwd.username}</span>
                  </div>
                  
                  <div className="strength-section">
                    <div className="strength-header">
                      <span className="strength-label">🛡️ Security Level:</span>
                      <span className={`strength-badge ${pwd.analysis.strength_category.toLowerCase().replace(' ', '-')}`}>
                        {pwd.analysis.strength_category}
                      </span>
                    </div>
                    <div className="strength-bar">
                      <div 
                        className="strength-fill"
                        style={{ width: `${(pwd.analysis.strength_score / 10) * 100}%` }}
                      ></div>
                    </div>
                    <div className="strength-score">{pwd.analysis.strength_score}/10</div>
                  </div>
                  
                  {pwd.isPwned && (
                    <div className="pwned-warning">
                      <span className="warning-icon">🚨</span>
                      <span className="warning-text">This password has been found in data breaches!</span>
                    </div>
                  )}
                  
                  {pwd.analysis.suggestions.length > 0 && (
                    <div className="suggestions-section">
                      <div className="suggestions-header">
                        <span className="suggestions-icon">💡</span>
                        <span className="suggestions-label">Improvements:</span>
                      </div>
                      <ul className="suggestions-list">
                        {pwd.analysis.suggestions.map((suggestion, index) => (
                          <li key={index} className="suggestion-item">
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {pwd.notes && (
                    <div className="notes-section">
                      <div className="notes-header">
                        <span className="notes-icon">📝</span>
                        <span className="notes-label">Notes:</span>
                      </div>
                      <p className="notes-content">{pwd.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PasswordHealthDashboard;