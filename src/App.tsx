/**
 * @fileoverview Main App component
 * @author Electro Kavir Development Team
 */
import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import LoginModal from './components/Auth/LoginModal/LoginModal';
import { AuthProvider } from './contexts';
import ChatbotPage from './../src/components/Chatbot/ChatbotPage'; // Make sure the path is correct
import './App.css';

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isLogin = location.pathname === '/login';

  // Success handler for login
  const handleLoginSuccess = () => {
    navigate('/chatbot');
  };

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            <LoginModal
              isOpen={isLogin}
              onClose={() => navigate('/')}
              onLoginSuccess={handleLoginSuccess}
            />
          }
        />
        <Route path="/chatbot" element={<ChatbotPage />} />
        {/* سایر روت‌ها */}
      </Routes>
    </>
  );
};
const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
};

export default App;
