import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PasswordToggleIcon } from "./PasswordToggleIcon";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setError("");
    navigate("/login");
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-faded-title">
        <h2>My Chemical Label®</h2>
        <p className="auth-sub-brand">4C®</p>
      </div>

      <div className="auth-card">
        <h3>Restablecer contraseña</h3>
        <p className="auth-desc">
          {location.state?.email
            ? `Crea una nueva contraseña para ${location.state.email}.`
            : "Ingresa y confirma tu nueva contraseña."}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nueva contraseña</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Usa al menos 8 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="password-toggle-btn"
              >
                <PasswordToggleIcon visible={showPassword} />
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Confirmar nueva contraseña</label>
            <div className="password-input-wrapper">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Repite tu nueva contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="password-toggle-btn"
              >
                <PasswordToggleIcon visible={showConfirm} />
              </button>
            </div>
          </div>

          {error && <p className="auth-error-msg">{error}</p>}

          <button type="submit" className="btn-success">
            Guardar contraseña
          </button>
        </form>
      </div>
    </div>
  );
}