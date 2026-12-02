import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PasswordToggleIcon } from './PasswordToggleIcon';
import { toast } from "react-toastify";
import { useAuthContext } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { loginUser, iniciadaSesion } = useAuthContext();

  // Si ya hay una sesión activa en el AuthContext, no mostrar el login
  useEffect(() => {
    if (iniciadaSesion) {
      navigate('/management', { replace: true });
    }
  }, [iniciadaSesion, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!email.trim()) newErrors.email = "El correo es obligatorio";
    if (!password.trim()) newErrors.password = "La contraseña es obligatoria";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      await loginUser(email, password, remember);
      toast.success("¡Inicio de sesión exitoso!", {
        position: "top-right",
        autoClose: 2000,
      });
      navigate('/management');
    } catch (error) {
      console.error("Error en login:", error);
      toast.error(error.message || "Error al iniciar sesión. Intenta de nuevo.");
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
            {errors.email && <small className="field-error">{errors.email}</small>}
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
            {errors.password && <small className="field-error">{errors.password}</small>}
          </div>

          <div className="form-checkbox">
            <label>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              /> Recordarme
            </label>
          </div>

          <button type="submit" className="btn-success" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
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