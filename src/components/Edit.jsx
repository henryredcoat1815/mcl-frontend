import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Generator from "./Generator";
import apiManager from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";
import { actualizarEtiquetaLocal } from "../utils/etiquetasLocales";
import { useAuthContext } from "../context/AuthContext";

const ROMBO_VACIO = {
  salud: "0",
  inflamabilidad: "0",
  reactividad: "0",
  especial: [],
};

export default function Edit() {
  const location = useLocation();
  const navigate = useNavigate();
  const { iniciadaSesion } = useAuthContext();

  const etiqueta = location.state?.etiquetaEditar;
  const tipo = location.state?.tipoEtiqueta; // "reactivo" o "solucion"

  if (!etiqueta || !tipo) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p>No se seleccionó ninguna etiqueta para editar.</p>
        <button className="btn-save" onClick={() => navigate("/dashboard")}>
          Volver al Dashboard
        </button>
      </div>
    );
  }

  const esReactivo = tipo === "reactivo";
  const pictos = etiqueta.pictogramas || [];

  // El backend guarda el rombo en rombo_seg: un objeto si estaba activo, [] si no
  const romboSeg = etiqueta.rombo_seg;
  const tieneRombo = Boolean(romboSeg) && typeof romboSeg === "object" && !Array.isArray(romboSeg);

  // Carga de datos
  const variablesIniciales = {
    name: esReactivo
      ? etiqueta.nombre_reactivo || etiqueta.nombre || ""
      : etiqueta.nombre_sol || etiqueta.nombre || "",
    date1: (esReactivo ? etiqueta.fecha_ingreso : etiqueta.fecha_preparacion)?.split("T")[0] || "",
    date2: etiqueta.fecha_caducidad ? etiqueta.fecha_caducidad.split("T")[0] : "",
    concentracion: etiqueta.concentracion || "",
    cantidad: etiqueta.cantidad || "",
    unidad: etiqueta.unidad || "",
    responsable: etiqueta.responsable || "",
    mostrarPictogramas: pictos.length > 0,
    pictogramas: pictos,
    rombo: tieneRombo,
    romboValores: tieneRombo ? { ...ROMBO_VACIO, ...romboSeg } : ROMBO_VACIO,
    formula: etiqueta.formula || "",
    imagen: etiqueta.image || "",
    mostrarEstructura: Boolean(etiqueta.image),
    numeroCas: etiqueta.num_cas || "",
    sustUtil: etiqueta.sustancias || "",
    recomendacion: etiqueta.recomendaciones || "",
  };

  const handleActualizar = async (datosActualizados) => {
    const endpoint = esReactivo
      ? `etiquetas/reactivos/${etiqueta.id}/`
      : `etiquetas/soluciones/${etiqueta.id}/`;

    const romboSegPayload = datosActualizados.rombo ? datosActualizados.romboValores : [];

    const payload = esReactivo
      ? {
          nombre_reactivo: datosActualizados.name,
          fecha_ingreso: datosActualizados.date1,
          fecha_caducidad: datosActualizados.date2,
          cantidad: datosActualizados.cantidad,
          unidad: datosActualizados.unidad,
          responsable: datosActualizados.responsable,
          num_cas: datosActualizados.numeroCas,
          recomendaciones: datosActualizados.recomendacion,
          formula: datosActualizados.formula,
          image: datosActualizados.mostrarEstructura ? datosActualizados.imagen : "",
          rombo_seg: romboSegPayload,
          pictogramas: datosActualizados.mostrarPictogramas
            ? datosActualizados.pictogramas
            : [],
        }
      : {
          nombre_sol: datosActualizados.name,
          fecha_preparacion: datosActualizados.date1,
          fecha_caducidad: datosActualizados.date2,
          concentracion: datosActualizados.concentracion,
          unidad: datosActualizados.unidad,
          responsable: datosActualizados.responsable,
          sustancias: datosActualizados.sustUtil,
          recomendaciones: datosActualizados.recomendacion,
          formula: datosActualizados.formula,
          rombo_seg: romboSegPayload,
          pictogramas: datosActualizados.mostrarPictogramas
            ? datosActualizados.pictogramas
            : [],
        };

    // Sin sesión: la etiqueta se actualiza en el navegador
    if (!iniciadaSesion) {
      try {
        actualizarEtiquetaLocal(tipo, etiqueta.id, payload);
        navigate("/management");
      } catch (error) {
        toast.error(error.message);
      }
      return;
    }

    try {
      await apiManager.put(endpoint, payload);
      navigate("/management");
    } catch (error) {
      console.error("No se pudo actualizar:", error.response?.data ?? error.message);
      toast.error(mensajeDeErrorApi(error));
    }
  };

  return (
    <Generator
      esEdicion={true}
      tipoInicial={tipo}
      datosIniciales={variablesIniciales}
      onSubmitCustom={handleActualizar}
    />
  );
}
