import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import './sidebar.css';

const Sidebar = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div 
      className={`sidebar-container ${isVisible ? 'visible' : ''}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <div className="sidebar">
        <div className="sidebar-header">
          <h3>Security Tools</h3>
        </div>
        <nav className="sidebar-nav">
          <Link to="/" className="nav-item">
            <span className="nav-icon">🔍</span>
            <span className="nav-text">Password Analyzer</span>
          </Link>
          {user && (
            <>
              <Link to="/password-health" className="nav-item">
                <span className="nav-icon">🛡️</span>
                <span className="nav-text">Password Health</span>
              </Link>
              <Link to="/dashboard" className="nav-item">
                <span className="nav-icon">📊</span>
                <span className="nav-text">Security Dashboard</span>
              </Link>
              <Link to="/vulnerability-analysis" className="nav-item">
                <span className="nav-icon">🔍</span>
                <span className="nav-text">Vulnerability Analysis</span>
              </Link>
              <Link to="/admin" className="nav-item">
                <span className="nav-icon">⚙️</span>
                <span className="nav-text">Admin Panel</span>
              </Link>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="nav-item">
                <span className="nav-icon">🔑</span>
                <span className="nav-text">Login</span>
              </Link>
              <Link to="/signup" className="nav-item">
                <span className="nav-icon">📝</span>
                <span className="nav-text">Sign Up</span>
              </Link>
            </>
          )}
          {user && (
            <button onClick={handleLogout} className="nav-item logout-btn">
              <span className="nav-icon">🚪</span>
              <span className="nav-text">Logout</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;