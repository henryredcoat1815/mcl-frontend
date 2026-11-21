import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PasswordToggleIcon } from './PasswordToggleIcon';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Conexión posterior con Django backend
    navigate('/management');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-faded-title">
        <h2>My Chemical Label®</h2>
        <p className="auth-sub-brand">4C®</p>
      </div>

      <div className="auth-card">
        <h3>Iniciar sesión</h3>
        <p className="auth-desc">Accede a tu cuenta para crear y gestionar tus etiquetas.</p>

        <form onSubmit={handleSubmit}>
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
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="password-toggle-btn"
              >
                <PasswordToggleIcon visible={showPassword} />
              </button>
            </div>
          </div>

          <div className="form-checkbox">
            <label>
              <input type="checkbox" /> Recordarme
            </label>
          </div>

          <button type="submit" className="btn-success">
            Ingresar
          </button>
        </form>

        <div className="auth-footer-links">
          <p onClick={() => navigate('/forgot-password')} className="link-green">
            ¿Olvidaste tu contraseña?
          </p>
          <p onClick={() => navigate('/register')} className="link-text-action">
            ¿No tienes una cuenta? Registrar
          </p>
        </div>
      </div>
    </div>
  );
}