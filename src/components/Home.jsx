import React from 'react';
import chemLabelImage from '../assets/MyChemicalLabel.jpeg';

export default function Home({ onNavigate }) {
  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>My Chemical Label®</h1>
        <p className="hero-subtitle">¡Crea tus etiquetas químicas fácilmente!</p>
        
        <div className="hero-banner-card">
          <img src={chemLabelImage} alt="My Chemical Label Banner" className="hero-img" />
        </div>
      </div>
    </div>
  );
}