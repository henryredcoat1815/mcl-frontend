import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuthContext } from "../context/AuthContext";

export default function Perfil() {
  const navigate = useNavigate();
  const [recordarSesion, setRecordarSesion] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);

  const { iniciadaSesion } = useAuthContext();
    if (!iniciadaSesion) {
        return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    const guardado = localStorage.getItem("recordarSesion") === "true";
    setRecordarSesion(guardado);
  }, []);

  const handleCerrarSesion = () => {
    //Borren la sesión 🗣️🗣️
    navigate("/login");
  };

  const handleRecordarSesion = (e) => {
    const checked = e.target.checked;
    setRecordarSesion(checked);
    localStorage.setItem("recordarSesion", String(checked));

    // console.log("Recordar sesión:", checked);
  };

  const handleEliminarCuenta = async () => {
    if (!confirmarEliminar) {
      setConfirmarEliminar(true);
      return;
    }
  };

  return (
    <div className="page-with-sidebar">
      <Sidebar />

      <div className="btn-perfil">
        <button className="btn-logout" onClick={handleCerrarSesion}>
          Cerrar sesión
        </button>
      </div>
      <div className="config-sesion">
        <h2>Configuración de sesión</h2>
        <div className="recordar-sesion">
          <label>Recordar sesión</label>

          <label className="switch">
            <input
              id="switch-recordar-sesion"
              type="checkbox"
              checked={recordarSesion}
              onChange={handleRecordarSesion}
            />
            <span className="slider"></span>
          </label>
        </div>
        <div className="acciones-peligrosas">
          <h3>Acciones peligrosas</h3>

          <button
            type="button"
            className="btn-eliminar"
            onClick={handleEliminarCuenta}
          >
            {confirmarEliminar ? "Confirmar eliminación" : "Eliminar cuenta"}
          </button>

          {confirmarEliminar && (
            <button
              type="button"
              className="btn-cancelar"
              onClick={() => setConfirmarEliminar(false)}
            >
              Cancelar
            </button>
          )}

          <div className="card-adver">
            Esta acción no se puede revertir, se eliminarán todas las etiquetas
            creadas y si se desea volver a hacer una cuenta, se tendrá que
            volver a registrar
          </div>
        </div>
      </div>
    </div>
  );
}
