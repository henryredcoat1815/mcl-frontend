import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import Generator from './components/Generator';
import './App.css';

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  //import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
  return (
    <div className="app-layout">
      <Navbar onNavigate={setCurrentView} />

      <main className="main-content">
        {currentView === 'home' && <Home onNavigate={setCurrentView} />}
        {currentView === 'login' && (
          <Login 
            onSwitchToRegister={() => setCurrentView('register')} 
            onLoginSuccess={() => setCurrentView('management')} 
          />
        )}
        {currentView === 'register' && (
          <Register 
            onSwitchToLogin={() => setCurrentView('login')} 
          />
        )}
        {currentView === 'management' && (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <h2>Vista de Gestión de Etiquetas (Próximamente)</h2>
          </div>
        )}
        {currentView === 'generator' && (
          <Generator 
            onSwitchToLogin={() => setCurrentView('generator')} 
          />
        )}
      </main>

      <Footer />
    </div>
  );
}