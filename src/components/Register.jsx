import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PasswordToggleIcon } from './PasswordToggleIcon';
import { apiPublic } from '../utils/ApiManager';

// Convierte el error de DRF (p. ej. { correoElectronico: ["ya existe"] }) en un mensaje legible
const mensajeDeError = (error) => {
  const data = error.response?.data;
  if (!data) return 'No se recibió respuesta del servidor';
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  const primero = Object.values(data)[0];
  return Array.isArray(primero) ? primero[0] : String(primero);
};

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    setLoading(true);
    try {
      await apiPublic.post('register/', {
        nombre: fullName,
        correoElectronico: email,
        password,
      });
      toast.success('¡Cuenta creada! Ya puedes iniciar sesión.', {
        position: 'top-right',
        autoClose: 2000,
      });
      navigate('/login');
    } catch (error) {
      console.error('Error en registro:', error.response?.data ?? error.message);
      toast.error(mensajeDeError(error));
    } finally {
      setLoading(false);
    }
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
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Crea una contraseña"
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
            <small className="form-hint">Usa al menos 8 caracteres.</small>
          </div>

          <div className="form-checkbox">
            <label>
              <input type="checkbox" required /> Acepto los{' '}
              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-legal-link"
              >
                Términos y condiciones
              </a>{' '}
              y el{' '}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-legal-link"
              >
                Aviso de privacidad
              </a>
              .
            </label>
          </div>

          <button type="submit" className="btn-success" disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <div className="auth-footer-links">
          <p onClick={() => navigate('/login')} className="link-text-action">
            ¿Ya tienes una cuenta? Ingresar
          </p>
        </div>
      </div>
    </div>
  );
}