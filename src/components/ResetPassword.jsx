import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { PasswordToggleIcon } from "./PasswordToggleIcon";
import { apiPublic } from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Solo se llega aquí después de verificar el código en /verify-code
  if (!location.state?.verificado || !location.state?.email) {
    return <Navigate to="/forgot-password" replace />;
  }
  const email = location.state.email;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setError("");

    setLoading(true);
    try {
      await apiPublic.post("reset/cambiar-contrasena/", { email, password });
      toast.success("Tu contraseña se actualizó. Ya puedes iniciar sesión.", {
        position: "top-right",
        autoClose: 2000,
      });
      navigate("/login", { replace: true });
    } catch (err) {
      const mensaje = mensajeDeErrorApi(err);
      toast.error(mensaje);
      // Si el código ya no es válido (p. ej. 403), se regresa al inicio del flujo
      if (err.response?.status === 403) {
        navigate("/forgot-password", { replace: true });
      }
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
        <h3>Restablecer contraseña</h3>
        <p className="auth-desc">
          {`Crea una nueva contraseña para ${email}.`}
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

          <button type="submit" className="btn-success" disabled={loading}>
            {loading ? "Guardando..." : "Guardar contraseña"}
          </button>
        </form>
      </div>
    </div>
  );
}