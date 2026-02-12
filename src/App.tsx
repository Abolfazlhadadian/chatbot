/**
 * @fileoverview Main App component
 * @author Electro Kavir Development Team
 */
import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import LoginModal from './components/Auth/LoginModal/LoginModal';
import { AuthProvider } from './contexts';
import ChatbotPage from './../src/components/Chatbot/ChatbotPage'; // Make sure the path is correct
import './App.css';

import { useAuth } from './contexts';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return null; // یا یک لودر نمایش بده
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
};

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
        {/* ریدایرکت از صفحه اصلی به لاگین */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route
          path="/login"
          element={
            <LoginModal
              isOpen={isLogin}
              onClose={() => navigate('/login')}
              onLoginSuccess={handleLoginSuccess}
            />
          }
        />
        <Route path="/chatbot" element={
          <ProtectedRoute>
            <ChatbotPage />
          </ProtectedRoute>
        } />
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
