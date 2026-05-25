import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SummaryProvider } from './context/SummaryContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <SummaryProvider>
          <App />
        </SummaryProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);
