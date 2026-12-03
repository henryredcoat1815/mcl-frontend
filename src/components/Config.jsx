import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useAuthContext } from "../context/AuthContext";
import apiProtected from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";

export default function Perfil() {
  const navigate = useNavigate();
  const [recordarSesion, setRecordarSesion] = useState(false);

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
    const { isConfirmed } = await Swal.fire({
      title: "¿Eliminar tu cuenta?",
      text: "Se eliminarán tu cuenta y todas tus etiquetas. Esta acción no se puede revertir.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      reverseButtons: true,
    });
    if (!isConfirmed) return;

    try {
      await apiProtected.delete("eliminar-cuenta/");
    } catch (error) {
      Swal.fire({
        title: "No se pudo eliminar la cuenta",
        text: mensajeDeErrorApi(error),
        icon: "error",
      });
      return;
    }

    // La cuenta ya no existe: se cierra la sesión local y se regresa al login
    await Swal.fire({
      title: "Cuenta eliminada",
      text: "Tu cuenta fue eliminada correctamente.",
      icon: "success",
      confirmButtonColor: "#198754",
    });
    await logoutUser();
    navigate("/login", { replace: true });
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
            Eliminar cuenta
          </button>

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
