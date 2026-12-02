import React, { useState } from "react";
import { Pictogramas, Rombo } from "./Pictogram";
import { toast } from "react-toastify";
import apiProtected from "../utils/ApiManager";
import Sidebar from "./Sidebar";

const DATOS_INICIALES = {
  // comunes
  name: "",
  date1: "",
  date2: "",
  concentracion: "",
  unidad: "",
  responsable: "",
  mostrarPictogramas: false,
  pictogramas: [],
  rombo: false,
  romboValores: {
    salud: "0",
    inflamabilidad: "0",
    reactividad: "0",
    especial: [],
  },
  // reactivo
  numeroKas: "",
  // solución
  sustUtil: "",
  recomendacion: "",
};

//____________________Funcion principal __________________

export default function Generator({
  esEdicion = false,
  tipoInicial = "",
  datosIniciales = DATOS_INICIALES,
  onSubmitCustom = null,
}) {
  const [tipo, setTipo] = useState(tipoInicial);
  const [datos, setDatos] = useState(datosIniciales);

  const handleChange = (campo, valor) =>
    setDatos((prev) => ({ ...prev, [campo]: valor }));

  const handleSubmit = async (e) => {
  e.preventDefault();
    if (onSubmitCustom) {
      await onSubmitCustom(datos);
      return;
    }

  const esReactivo = tipo === "reactivo";
  const endpoint = esReactivo
    ? "etiquetas/reactivos/"
    : "etiquetas/soluciones/";

  const payload = esReactivo
    ? {
        nombre_reactivo: datos.name,
        fecha_caducidad: datos.date2,
        cantidad: datos.cantidad,
        unidad: datos.unidad,
        responsable: datos.responsable,
        num_cas: datos.numeroKas,
        pictogramas: datos.mostrarPictogramas ? datos.pictogramas : [],
      }
    : {
        nombre_sol: datos.name,
        fecha_caducidad: datos.date2,
        concentracion: datos.concentracion,
        unidad: datos.unidad,
        responsable: datos.responsable,
        sustancias: datos.sustUtil,
        recomendaciones: datos.recomendacion,
        pictogramas: datos.mostrarPictogramas ? datos.pictogramas : [],
      };

  try {
    await apiProtected.post(endpoint, payload);
    toast.success("¡Guardado de etiqueta exitoso!", {
            position: "top-right",
            autoClose: 2000,
          });
          
  } catch (error) {
    console.error("No se pudo guardar la etiqueta:", error.response?.data ?? error.message);
  }
};

  return (
    <div className="page-with-sidebar">
      <Sidebar/>

    <div className="auth-wrapper">
      <div className="auth-card-faded-title">
        <h2>{esEdicion ? "Editar Etiqueta" : "Generar Etiqueta"}</h2>
      </div>

      {!esEdicion && (
      <div className="selector">
        <button
          type="button"
          className={tipo === "reactivo" ? "selected" : ""}
          onClick={() => setTipo("reactivo")}
        >
          Reactivo
        </button>
        <button
          type="button"
          className={tipo === "solucion" ? "selected" : ""}
          onClick={() => setTipo("solucion")}
        >
          Solución
        </button>
      </div>
      )}

      {tipo && (
        <form onSubmit={handleSubmit}>
          <Formulario datos={datos} onChange={handleChange} esReactivo={tipo === "reactivo"} />

          {tipo === "reactivo" && (
            <div className="element-content">
              <label>Número KAS</label>
              <input
                type="text"
                value={datos.numeroKas}
                onChange={(e) => handleChange("numeroKas", e.target.value)}
                required
              />
            </div>
          )}

          {tipo === "solucion" && (
            <>
              <div className="element-content">
                <label>Sustancias utilizadas</label>
                <input
                  type="text"
                  value={datos.sustUtil}
                  onChange={(e) => handleChange("sustUtil", e.target.value)}
                  required
                />
              </div>
              <div className="element-content">
                <label>Recomendaciones de manejo</label>
                <input
                  type="text"
                  value={datos.recomendacion}
                  onChange={(e) =>
                    handleChange("recomendacion", e.target.value)
                  }
                  required
                />
              </div>
            </>
          )}

          <center>
            <button type="submit" className="btn-save">
              {esEdicion ? "Editar" : "Generar"}
            </button>
          </center>
          
        </form>
      )}
    </div>
    </div>
  );
}

//______________Formulario_______________

function Formulario({ datos, onChange, esReactivo = false }) {
  const handleCheckboxPictogramas = (e) => {
    const checked = e.target.checked;
    onChange("mostrarPictogramas", checked);
    if (!checked) onChange("pictogramas", []);
  };
  const unidades_sol = [
    { value: "%", label: "% (porcentaje)" },
    { value: "% m/m", label: "% m/m" },
    { value: "% m/v", label: "% m/v" },
    { value: "% v/v", label: "% v/v" },
    { value: "g/L", label: "g/L" },
    { value: "mg/L", label: "mg/L" },
    { value: "mol/L", label: "mol/L" },
    { value: "mol/kg", label: "mol/kg" },
    { value: "eq/L", label: "eq/L" },
    { value: "mmol/L", label: "mmol/L" },
    { value: "ppm", label: "ppm" },
    { value: "ppb", label: "ppb" },
    { value: "ppt", label: "ppt" },
  ];
  const unidades_reactivo = [
    { value: "g", label: "Gramo(s)" },
    { value: "mg", label: "Miligramo(s)" },
    { value: "kg", label: "Kilogramo(s)" },
    { value: "ml", label: "Mililitro(s)" },
    { value: "L", label: "Litro(s)" },
    { value: "mol", label: "Mol(s)" },
    { value: "mmol", label: "Milimol(s)" },
    { value: "𝝁𝐦𝐨𝐥", label: "Micromol(s)" },
  ]

  return (
    <div>
      <div className="element-content">
        <label>Nombre</label>
        <input
          type="text"
          value={datos.name}
          onChange={(e) => onChange("name", e.target.value)}
          required
        />
      </div>

      <div className="element-content">
        <label>Fecha de creación</label>
        <input
          type="date"
          value={datos.date1}
          onChange={(e) => onChange("date1", e.target.value)}
          required
        />
      </div>

      <div className="element-content">
        <label>Fecha de caducidad</label>
        <input
          type="date"
          value={datos.date2}
          min={datos.date1}
          onChange={(e) => onChange("date2", e.target.value)}
          required
        />
      </div>

      <div className="element-content">
        <label>{esReactivo ? "Cantidad" : "Concentración"}</label>
        <div className="concentracion">
          <input
            type="number"
            value={esReactivo ? datos.cantidad : datos.concentracion}
            onChange={esReactivo ? (e) => onChange("cantidad", e.target.value): (e) => onChange("concentracion", e.target.value)}
            required
          />
          <select
            value={datos.unidad}
            onChange={(e) => onChange("unidad", e.target.value)}
            className={datos.unidad ? "select-seleccionado" : ""}
            required
          >
            <option value="">Selecciona una unidad</option>
            {esReactivo ? 
              unidades_reactivo.map((unidad) => (
              <option key={unidad.value} value={unidad.value}>
                {unidad.label}
              </option>
            )) :
            unidades_sol.map((unidad) => (
              <option key={unidad.value} value={unidad.value}>
                {unidad.label}
              </option>
            ))}
            
          </select>
        </div>
      </div>

      <div className="element-content">
        <label>Información del responsable</label>
        <input
          type="text"
          value={datos.responsable}
          onChange={(e) => onChange("responsable", e.target.value)}
          required
        />
      </div>

      <div className="element-content">
        <label>
          <input
            type="checkbox"
            checked={datos.mostrarPictogramas}
            onChange={handleCheckboxPictogramas}
          />
          Pictogramas
        </label>
        <p className="auth-desc">
          Seleccione uno o más pictogramas para marcar su peligrosidad o
          propiedades fisicoquímicas.
        </p>
        {datos.mostrarPictogramas && (
          <Pictogramas
            seleccionados={datos.pictogramas}
            onChange={(nuevos) => onChange("pictogramas", nuevos)}
          />
        )}
      </div>

      <div className="element-content">
        <label>
          <input
            type="checkbox"
            checked={datos.rombo}
            onChange={(e) => onChange("rombo", e.target.checked)}
          />
          Rombo de Seguridad
        </label>
        <p className="auth-desc">
          Incluir el rombo de seguridad en la etiqueta.
        </p>
        {datos.rombo && (
        <Rombo
          valores={datos.romboValores}
          onChange={(nuevos) => onChange("romboValores", nuevos)}
        />
        )}
      </div>
    </div>
  );
}
