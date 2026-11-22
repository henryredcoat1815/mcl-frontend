import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Generator from "./Generator";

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
    unidad: etiqueta.unidad || "",
    responsable: etiqueta.responsable || "",
    mostrarPictogramas: pictos.length > 0,
    pictogramas: pictos,
    rombo: Boolean(etiqueta.rombo),
    romboValores: etiqueta.romboValores || {
      salud: "",
      inflamabilidad: "",
      reactividad: "",
      especial: [],
    },
    numeroKas: etiqueta.num_cas || "",
    sustUtil: etiqueta.sustancias || "",
    recomendacion: etiqueta.recomendaciones || "",
  };

  const handleActualizar = async (datosActualizados) => {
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