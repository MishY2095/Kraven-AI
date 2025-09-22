import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import AnimationPage from './AnimationPage';
import Sidebar from './sidebar';
import MainPage from './MainPage';
import PasswordHealthDashboard from './PasswordHealthDashboard';
import Dashboard from './Dashboard';
import VulnerabilityAnalysisPage from './VulnerabilityAnalysisPage';
import LoginPage from './LoginPage';
import SignupPage from './SignupPage';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);

  const handleAnimationComplete = () => {
    setShowAnimation(false);
  };

  // Only show animation on root path
  const currentPath = window.location.pathname;
  const shouldShowAnimation = showAnimation && currentPath === '/';

  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          {shouldShowAnimation ? (
            <AnimationPage onComplete={handleAnimationComplete} duration={5000} />
          ) : (
            <>
              <Sidebar />
              <main className="main-content">
                <Routes>
                  <Route 
                    path="/" 
                    element={
                      <MainPage 
                        password={password}
                        setPassword={setPassword}
                        showPassword={showPassword}
                        setShowPassword={setShowPassword}
                      />
                    } 
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/vulnerability-analysis" element={
                    <ProtectedRoute>
                      <VulnerabilityAnalysisPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/password-health" element={
                    <ProtectedRoute>
                      <PasswordHealthDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="*" element={<MainPage 
                    password={password}
                    setPassword={setPassword}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                  />} />
                </Routes>
              </main>
            </>
          )}
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;