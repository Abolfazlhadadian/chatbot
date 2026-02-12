/**
 * @fileoverview Simple App for Testing
 */

import React from 'react';
import './App.css';

const App: React.FC = () => {
  console.log('🚀 App is rendering!');
  
  return (
    <div 
      style={{
        minHeight: '100vh',
        backgroundColor: '#1a1a2e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        color: 'white',
        fontFamily: 'Vazir, sans-serif',
        direction: 'rtl'
      }}
    >
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
        🎉 الکترو کویر چت‌بات
      </h1>
      <p style={{ color: '#888' }}>
        اپلیکیشن در حال اجرا است!
      </p>
      <button
        onClick={() => alert('سلام!')}
        style={{
          marginTop: '2rem',
          padding: '12px 32px',
          backgroundColor: '#e63946',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '1rem',
          cursor: 'pointer'
        }}
      >
        تست کلیک
      </button>
    </div>
  );
};

export default App;
