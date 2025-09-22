import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainPage from './MainPage';
import VulnerabilityAnalysisPage from './VulnerabilityAnalysisPage';
import PasswordHealthDashboard from './PasswordHealthDashboard';
import AdminDashboard from './AdminDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/dashboard" element={<PasswordHealthDashboard />} />
        <Route path="/password-health" element={<PasswordHealthDashboard />} />
        <Route path="/vulnerability-analysis" element={<VulnerabilityAnalysisPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App; 