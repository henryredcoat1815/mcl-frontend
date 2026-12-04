import React, { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import Sidebar from "./Sidebar";
import { PasswordToggleIcon } from "./PasswordToggleIcon";
import { useAuthContext } from "../context/AuthContext";
import apiProtected from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";

export default function Perfil() {
  const navigate = useNavigate();
  const [nombreUsuario, setNombreUsuario] = useState("Usuario");
  const [correoActual, setCorreoActual] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const { iniciadaSesion } = useAuthContext();

  // Carga los datos reales del perfil desde el backend
  useEffect(() => {
    if (!iniciadaSesion) return;
    apiProtected
      .get("profile/")
      .then(({ data }) => {
        setNombreUsuario(data.nombre || "Usuario");
        setCorreoActual(data.correoElectronico || "");
      })
      .catch((error) => toast.error(mensajeDeErrorApi(error)));
  }, [iniciadaSesion]);

  if (!iniciadaSesion) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeExito(false);

    // Solo se envían los campos que realmente cambian
    const payload = {};
    const correoNuevo = email.trim();
    if (correoNuevo && correoNuevo.toLowerCase() !== correoActual.toLowerCase()) {
      payload.correoElectronico = correoNuevo;
    }
    if (password) {
      payload.password = password;
    }

    if (Object.keys(payload).length === 0) {
      toast.info("No hay cambios que guardar.");
      return;
    }

    setGuardando(true);
    try {
      const { data } = await apiProtected.patch("profile/", payload);
      setNombreUsuario(data.perfil.nombre || nombreUsuario);
      setCorreoActual(data.perfil.correoElectronico || correoActual);
      setEmail("");
      setPassword("");

      if (data.cambios.length === 0) {
        toast.info("No hay cambios que guardar.");
      } else {
        setMensajeExito(true);
        toast.success("Tus datos se han actualizado correctamente.", {
          position: "top-right",
          autoClose: 2000,
        });
      }
    } catch (error) {
      toast.error(mensajeDeErrorApi(error));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="page-with-sidebar">
      <Sidebar />
      <div className="auth-wrappedr">
        <div className="auth-card-perfil">

          <div className="contend-image-icon">
            <h3>Hola, {nombreUsuario}</h3>

            <div className="perfil-avatar">
              <svg
                viewBox="0 0 24 24"
                width="26"
                height="26"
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
              <label>Correo electrónico</label>

              <input
                type="email"
                placeholder={correoActual || "Ingrese su nuevo correo"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Cambiar contraseña</label>

              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Déjalo vacío para no cambiarla"
                  value={password}
                  minLength={8}
                  onChange={(e) => setPassword(e.target.value)}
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

            <button type="submit" className="btn-success" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar cambios"}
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
