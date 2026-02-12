/**
 * @fileoverview Main App component with WebSocket integration
 * @author Electro Kavir Development Team
 */

import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { WebSocketProvider } from './contexts/WebSocketContext';
import { ChatPage } from './components/Chat';
import { LoginModal } from './components/Auth';
import { useAuth } from './contexts/AuthContext';
import './App.css';

/**
 * Main Chat Application Component
 */
const ChatApp: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // Show login modal if not authenticated
  if (!isAuthenticated) {
    return (
      <div 
        className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center relative"
        style={{
          backgroundImage: `url('/163972639590833200.jpg')`,
          backgroundColor: '#1a1a2e',
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/50" />
        
        {/* Login Modal */}
        <div className="relative z-10">
          <LoginModal isOpen={true} onClose={() => {}} />
        </div>
      </div>
    );
  }

  // Show chat page after login
  return <ChatPage />;
};

/**
 * Root App Component with Providers
 */
const App: React.FC = () => {
  console.log('🚀 App component rendering...');
  
  // WebSocket server URL - در محیط واقعی از environment variable استفاده کنید
  const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/chat';
  
  console.log('📡 WebSocket URL:', wsUrl);

  return (
    <AuthProvider>
      <WebSocketProvider url={wsUrl} autoConnect={false}>
        <ChatApp />
      </WebSocketProvider>
    </AuthProvider>
  );
};

export default App;
