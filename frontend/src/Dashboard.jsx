import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import './dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [securityScore, setSecurityScore] = useState(85);
  const [threatsBlocked, setThreatsBlocked] = useState(127);
  const [passwordsAnalyzed, setPasswordsAnalyzed] = useState(42);
  const [vulnerabilitiesFound, setVulnerabilitiesFound] = useState(3);
  
  // Removed Security Analysis Dashboard state - keeping simple dashboard

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Removed Security Analysis Dashboard handlers - keeping simple dashboard

  const securityMetrics = [
    {
      title: 'Security Score',
      value: securityScore,
      unit: '%',
      icon: '🛡️',
      color: securityScore >= 80 ? '#4CAF50' : securityScore >= 60 ? '#FF9800' : '#F44336',
      trend: '+5%',
      description: 'Overall security rating'
    },
    {
      title: 'Threats Blocked',
      value: threatsBlocked,
      unit: '',
      icon: '🚫',
      color: '#2196F3',
      trend: '+12',
      description: 'Attacks prevented today'
    },
    {
      title: 'Passwords Analyzed',
      value: passwordsAnalyzed,
      unit: '',
      icon: '🔍',
      color: '#9C27B0',
      trend: '+8',
      description: 'Total passwords checked'
    },
    {
      title: 'Vulnerabilities',
      value: vulnerabilitiesFound,
      unit: '',
      icon: '⚠️',
      color: '#FF5722',
      trend: '-2',
      description: 'Issues requiring attention'
    }
  ];

  const recentActivities = [
    { action: 'Password strength analysis', time: '2 minutes ago', type: 'analysis' },
    { action: 'Vulnerability scan completed', time: '15 minutes ago', type: 'scan' },
    { action: 'Security recommendations updated', time: '1 hour ago', type: 'update' },
    { action: 'Threat detection alert', time: '2 hours ago', type: 'alert' },
    { action: 'Password health check', time: '3 hours ago', type: 'check' }
  ];

  const quickActions = [
    { title: 'Analyze Password', icon: '🔐', action: () => navigate('/') },
    { title: 'Vulnerability Scan', icon: '🔍', action: () => navigate('/vulnerability-analysis') },
    { title: 'Security Report', icon: '📊', action: () => console.log('Generate report') },
    { title: 'Settings', icon: '⚙️', action: () => console.log('Open settings') }
  ];

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="dashboard-title">KravnAI Security Dashboard</h1>
            <p className="dashboard-subtitle">Real-time security monitoring and analysis</p>
          </div>
          <div className="header-right">
            <div className="time-display">
              <div className="current-time">{formatTime(currentTime)}</div>
              <div className="current-date">{formatDate(currentTime)}</div>
            </div>
            <button onClick={() => navigate('/')} className="home-button">
              🏠 Home
            </button>
            <button onClick={handleLogout} className="logout-button">
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      {/* Security Metrics Grid */}
      <div className="metrics-grid">
        {securityMetrics.map((metric, index) => (
          <div key={index} className="metric-card" style={{ '--metric-color': metric.color }}>
            <div className="metric-header">
              <div className="metric-icon">{metric.icon}</div>
              <div className="metric-trend">{metric.trend}</div>
            </div>
            <div className="metric-content">
              <div className="metric-value">
                {metric.value}
                <span className="metric-unit">{metric.unit}</span>
              </div>
              <div className="metric-title">{metric.title}</div>
              <div className="metric-description">{metric.description}</div>
            </div>
            <div className="metric-glow"></div>
          </div>
        ))}
      </div>

      {/* Recent Activities */}
      <div className="recent-activities">
        <h2 className="section-title">Recent Activities</h2>
        <div className="activities-list">
          {recentActivities.map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon">
                {activity.type === 'analysis' && '🔍'}
                {activity.type === 'scan' && '🛡️'}
                {activity.type === 'update' && '🔄'}
                {activity.type === 'alert' && '⚠️'}
                {activity.type === 'check' && '✅'}
              </div>
              <div className="activity-content">
                <div className="activity-action">{activity.action}</div>
                <div className="activity-time">{activity.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2 className="section-title">Quick Actions</h2>
        <div className="quick-actions-grid">
          {quickActions.map((action, index) => (
            <button 
              key={index} 
              className="quick-action-btn"
              onClick={action.action}
            >
              <div className="action-icon">{action.icon}</div>
              <div className="action-title">{action.title}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;