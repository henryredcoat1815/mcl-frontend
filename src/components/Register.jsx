import React, { useState } from 'react';

export default function Register({ onSwitchToLogin }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Lógica de registro para la BD
    onSwitchToLogin();
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-faded-title">
        <h2>My Chemical Label®</h2>
        <p className="auth-sub-brand">4C®</p>
      </div>

      <div className="auth-card">
        <h3>Crear una cuenta</h3>
        <p className="auth-desc">Regístrate para crear y gestionar tus etiquetas.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre completo</label>
            <input 
              type="text" 
              placeholder="Ingresa tu nombre completo" 
              value={fullName} 
              onChange={(e) => setFullName(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Correo electrónico</label>
            <input 
              type="email" 
              placeholder="nombre@ejemplo.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input 
              type="password" 
              placeholder="Crea una contraseña" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
            <small className="form-hint">Usa al menos 8 caracteres.</small>
          </div>

          <div className="form-checkbox">
            <label>
              <input type="checkbox" required /> Acepto los Términos y condiciones y el Aviso de privacidad.
            </label>
          </div>

          <button type="submit" className="btn-success">Crear cuenta</button>
        </form>

        <div className="auth-footer-links">
          <p onClick={onSwitchToLogin} className="link-text-action">
            ¿Ya tienes una cuenta? Ingresar
          </p>
        </div>
      </div>
    </div>
  );
}