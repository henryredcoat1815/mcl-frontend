import React, { useState} from "react";
import { useNavigate, Navigate} from "react-router-dom";
import Sidebar from "./Sidebar";
import { PasswordToggleIcon } from './PasswordToggleIcon';
import { useAuthContext } from "../context/AuthContext";

export default function Perfil() {
  const navigate = useNavigate();
  const [nombreUsuario, setNombreUsuario] = useState(() => {
  return localStorage.getItem("usuario") || "Usuario";});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(false);
  const { iniciadaSesion } = useAuthContext();

  const handleSubmit = (e) => {
    e.preventDefault();

    setMensajeExito(true);
    setEmail("");
    setPassword("");
  };

  if (!iniciadaSesion) {
        return <Navigate to="/login" replace />;
  }

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleCerrarSesion = () => {
    // Borren la sesión 🗣️🗣️
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <div className="page-with-sidebar">
      <Sidebar />

      <div className="btn-perfil">
        <button className="btn-logout" onClick={handleCerrarSesion}>
          Cerrar sesión
        </button>
      </div>

      <div className="auth-wrappedr">
        <div className="auth-card-perfil">

          <div className="contend-image-icon">
            <h3>Hola, {nombreUsuario}</h3>

            <div className="image-icon">
              <svg
                viewBox="0 0 24 24"
                width="45"
                height="45"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nuevo correo electrónico</label>

              <input
                type="email"
                placeholder="Ingrese su nuevo correo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Cambiar contraseña</label>

              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Ingrese su nueva contraseña"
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
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-success">
              Guardar cambios
            </button>

            {mensajeExito && (
              <p className="mensaje-exito">
                ¡Tus datos se han actualizado correctamente!
              </p>
            )}

            <div className="card">
              <p className="auth-desc">
                En la aplicación puede gestionar y modificar sus datos
                personales así como la privacidad de su perfil.
              </p>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
