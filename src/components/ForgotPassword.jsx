import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/verify-code", { state: { email } });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-faded-title">
        <h2>My Chemical Label®</h2>
        <p className="auth-sub-brand">4C®</p>
      </div>

      <div className="auth-card">
        <h3>Recuperar contraseña</h3>
        <p className="auth-desc">
          Ingresa el correo electrónico asociado a tu cuenta para recibir un código de verificación.
        </p>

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

          <button type="submit" className="btn-success">
            Enviar código
          </button>
        </form>

        <div className="auth-footer-links">
          <p className="link-text-action" onClick={() => navigate("/login")}>
            Volver a iniciar sesión
          </p>
        </div>
      </div>
    </div>
  );
}