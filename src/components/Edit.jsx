import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Generator from "./Generator";
import apiManager from "../utils/ApiManager";
export default function Edit() {
  const location = useLocation();
  const navigate = useNavigate();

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

  // Carga de datos
  const variablesIniciales = {
    name: esReactivo
      ? etiqueta.nombre_reactivo || etiqueta.nombre || ""
      : etiqueta.nombre_sol || etiqueta.nombre || "",
    date1: etiqueta.fecha_creacion ? etiqueta.fecha_creacion.split("T")[0] : "",
    date2: etiqueta.fecha_caducidad ? etiqueta.fecha_caducidad.split("T")[0] : "",
    concentracion: etiqueta.concentracion || "",
    cantidad: etiqueta.cantidad || "",
    unidad: etiqueta.unidad || "",
    responsable: etiqueta.responsable || "",
    mostrarPictogramas: pictos.length > 0,
    pictogramas: pictos,
    rombo: Boolean(etiqueta.rombo),
    romboValores: etiqueta.romboValores || {
      salud: "0",
      inflamabilidad: "0",
      reactividad: "0",
      especial: [],
    },
    numeroKas: etiqueta.num_cas || "",
    sustUtil: etiqueta.sustancias || "",
    recomendacion: etiqueta.recomendaciones || "",
  };

  const handleActualizar = async (datosActualizados) => {
  const esReactivo = tipo === "reactivo";

  const endpoint = esReactivo
    ? `etiquetas/reactivos/${etiqueta.id}/`
    : `etiquetas/soluciones/${etiqueta.id}/`;

  const payload = esReactivo
    ? {
        nombre_reactivo: datosActualizados.name,
        fecha_caducidad: datosActualizados.date2,
        cantidad: datosActualizados.cantidad,
        unidad: datosActualizados.unidad,
        responsable: datosActualizados.responsable,
        num_cas: datosActualizados.numeroKas,
        pictogramas: datosActualizados.mostrarPictogramas
          ? datosActualizados.pictogramas
          : [],
      }
    : {
        nombre_sol: datosActualizados.name,
        fecha_caducidad: datosActualizados.date2,
        concentracion: datosActualizados.concentracion,
        unidad: datosActualizados.unidad,
        responsable: datosActualizados.responsable,
        sustancias: datosActualizados.sustUtil,
        recomendaciones: datosActualizados.recomendacion,
        pictogramas: datosActualizados.mostrarPictogramas
          ? datosActualizados.pictogramas
          : [],
      };

  try {
    await apiManager.put(endpoint, payload);
    navigate("/management");
  } catch (error) {
    console.error(
      "No se pudo actualizar:",
      error.response?.data ?? error.message,
    );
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