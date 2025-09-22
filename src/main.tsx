import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Initialize Firebase and other services
import './lib/firebase';
import { validateConfig } from './lib/config';

// Validate environment configuration
if (!validateConfig()) {
  console.error('Missing required environment variables. Please check your .env file.');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
