import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuthContext } from "../context/AuthContext";
import apiProtected from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";

export default function Perfil() {
  const navigate = useNavigate();
  const [recordarSesion, setRecordarSesion] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  
  const { iniciadaSesion, logoutUser } = useAuthContext();

  // Los hooks van antes del return condicional para no romper las reglas de React
  useEffect(() => {
    const guardado = localStorage.getItem("recordarSesion") === "true";
    setRecordarSesion(guardado);
  }, []);

  if (!iniciadaSesion) {
    return <Navigate to="/login" replace />;
  }

  const handleRecordarSesion = async (e) => {
    const checked = e.target.checked;
    const anterior = recordarSesion;
    setRecordarSesion(checked);

    try {
      // Cambia la duración de la sesión actual en el servidor (1 hora o 7 días)
      await apiProtected.post("cambiar-duracion-sesion", { remember: checked });
      localStorage.setItem("recordarSesion", String(checked));
      toast.success(checked ? "La sesión durará 7 días." : "La sesión durará 1 hora.", {
        position: "top-right",
        autoClose: 2000,
      });
    } catch (error) {
      // Si el servidor no aceptó el cambio, se regresa el interruptor
      setRecordarSesion(anterior);
      toast.error(mensajeDeErrorApi(error));
    }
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
