
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import './index.css';
import App from './App.jsx';
import Landing from './landing.jsx';
import Login from './login.jsx';
import Forgot from './forgot.jsx';
import Reset from './reset.jsx';
import Dashboard from './dashboard.jsx';
import Profile from './profile.jsx';
import Radar from './radar.jsx';
import Messages from './messages.jsx';
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StrictMode>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/reset-password" element={<Reset />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/radar" element={<Radar />} />
        <Route path="/messages" element={<Messages />} />
        
      </Routes>
    </StrictMode>
  </BrowserRouter>
);
