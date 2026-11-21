import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoMCL from '../assets/MCL.jpeg';

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div
        className="nav-logo-container"
        onClick={() => navigate('/')}
        style={{ cursor: 'pointer' }}
      >
        <img src={logoMCL} alt="MCL Logo" className="nav-logo" />
      </div>
      <nav className="nav-links">
        <span onClick={() => navigate('/generator')}>Nueva Etiqueta</span>
        <span onClick={() => navigate('/management')}>Gestión</span>
        <span onClick={() => navigate('/contact')}>Contacto</span>
        <div className="nav-profile-icon" onClick={() => navigate('/login')}>
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        </div>
      </nav>
    </header>
  );
}