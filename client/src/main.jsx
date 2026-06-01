import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ViewProvider } from './context/ViewContext';
import { AuthProvider } from './context/AuthContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ViewProvider>
          <App />
        </ViewProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
