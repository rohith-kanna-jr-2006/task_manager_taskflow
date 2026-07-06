import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.js';
import './styles/variables.css';
import './styles/main.css';
import './styles/components.css';
import './styles/dashboard.css';
import './styles/auth.css';
import './styles/tasks.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
