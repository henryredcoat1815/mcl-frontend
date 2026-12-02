import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiPublic } from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiPublic.post("reset/enviar-codigo/", { email });
      // "desdeRecuperacion" es lo que permite entrar a /verify-code
      navigate("/verify-code", { state: { email, desdeRecuperacion: true } });
    } catch (error) {
      toast.error(mensajeDeErrorApi(error));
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

          <button type="submit" className="btn-success" disabled={loading}>
            {loading ? "Enviando..." : "Enviar código"}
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