import React, { useState } from "react";
import { Pictogramas, Rombo } from "./Pictogram";
import { toast } from "react-toastify";
import apiProtected from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";
import { crearEtiquetaLocal } from "../utils/etiquetasLocales";
import { useAuthContext } from "../context/AuthContext";
import Sidebar from "./Sidebar";

// Marca visual de campo obligatorio
const Asterisco = () => <span className="campo-requerido">*</span>;

const DATOS_INICIALES = {
  // comunes
  name: "",
  formula: "",
  imagen: "",
  mostrarEstructura: false,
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
  numeroCas: "",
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
  const { iniciadaSesion, cargandoSesion } = useAuthContext();

  const handleChange = (campo, valor) =>
    setDatos((prev) => ({ ...prev, [campo]: valor }));

  const handleSubmit = async (e) => {
  e.preventDefault();

    // El backend rechaza textos vacíos o de solo espacios (HTML "required" no los detecta)
    const textosObligatorios = [datos.name, datos.unidad, datos.responsable];
    if (tipo === "solucion") textosObligatorios.push(datos.sustUtil);
    if (textosObligatorios.some((texto) => !String(texto ?? "").trim())) {
      toast.error("Los campos obligatorios no pueden estar vacíos ni tener solo espacios.");
      return;
    }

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
        fecha_ingreso: datos.date1,
        fecha_caducidad: datos.date2,
        cantidad: datos.cantidad,
        unidad: datos.unidad,
        responsable: datos.responsable,
        num_cas: datos.numeroCas,
        recomendaciones: datos.recomendacion,
        formula: datos.formula,
        image: datos.mostrarEstructura ? datos.imagen : "",
        rombo_seg: datos.rombo ? datos.romboValores : [],
        pictogramas: datos.mostrarPictogramas ? datos.pictogramas : [],
      }
    : {
        nombre_sol: datos.name,
        fecha_preparacion: datos.date1,
        fecha_caducidad: datos.date2,
        concentracion: datos.concentracion,
        unidad: datos.unidad,
        responsable: datos.responsable,
        sustancias: datos.sustUtil,
        recomendaciones: datos.recomendacion,
        formula: datos.formula,
        rombo_seg: datos.rombo ? datos.romboValores : [],
        pictogramas: datos.mostrarPictogramas ? datos.pictogramas : [],
      };

  if (cargandoSesion) {
    toast.info("Verificando la sesión, intenta de nuevo en un momento.");
    return;
  }

  // Sin sesión: la etiqueta se guarda en el navegador
  if (!iniciadaSesion) {
    try {
      crearEtiquetaLocal(tipo, payload);
      toast.success("¡Etiqueta guardada en este navegador!", {
        position: "top-right",
        autoClose: 2000,
      });
    } catch (error) {
      toast.error(error.message);
    }
    return;
  }

  try {
    await apiProtected.post(endpoint, payload);
    toast.success("¡Guardado de etiqueta exitoso!", {
            position: "top-right",
            autoClose: 2000,
          });
          
  } catch (error) {
    console.error("No se pudo guardar la etiqueta:", error.response?.data ?? error.message);
    toast.error(mensajeDeErrorApi(error));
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
              <label>Número CAS <Asterisco /></label>
              <input
                type="text"
                value={datos.numeroCas}
                onChange={(e) => handleChange("numeroCas", e.target.value)}
                maxLength={12}
                required
              />
            </div>
          )}

          {tipo === "solucion" && (
            <div className="element-content">
              <label>Sustancias utilizadas <Asterisco /></label>
              <input
                type="text"
                value={datos.sustUtil}
                onChange={(e) => handleChange("sustUtil", e.target.value)}
                required
              />
            </div>
          )}

          <div className="element-content">
            <label>Recomendaciones de manejo</label>
            <textarea
              value={datos.recomendacion}
              onChange={(e) => handleChange("recomendacion", e.target.value)}
              rows={4}
              maxLength={2000}
            />
          </div>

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
  const [buscando, setBuscando] = useState(false);
  const [cargandoEstructura, setCargandoEstructura] = useState(false);

  const handleCheckboxPictogramas = (e) => {
    const checked = e.target.checked;
    onChange("mostrarPictogramas", checked);
    if (!checked) onChange("pictogramas", []);
  };

  // Al marcar el checkbox, pide la imagen de la estructura con el número CAS encontrado
  const handleCheckboxEstructura = async (e) => {
    const checked = e.target.checked;
    if (!checked) {
      onChange("mostrarEstructura", false);
      onChange("imagen", "");
      return;
    }

    const rn = (datos.numeroCas || "").trim();
    if (!rn) {
      toast.error("Busca primero el reactivo con nombre CAS para ver su estructura o ingresa su número CAS y vuelve a intentar");
      return;
    }

    setCargandoEstructura(true);
    try {
      const { data } = await apiProtected.get("cas/estructura/", { params: { rn } });
      onChange("imagen", data.image);
      onChange("mostrarEstructura", true);
    } catch (error) {
      onChange("mostrarEstructura", false);
      onChange("imagen", "");
      if (error.response?.status === 404) {
        toast.error("No hay imagen disponible de la estructura química.");
      } else {
        toast.error(mensajeDeErrorApi(error));
      }
    } finally {
      setCargandoEstructura(false);
    }
  };

  // Busca en CAS con el texto del campo Nombre (en inglés)
  const buscarPorNombreCas = async () => {
    const nombre = datos.name.trim();
    if (!nombre) {
      toast.error("Escribe el nombre CAS en inglés en el campo Nombre para buscar.");
      return;
    }

    setBuscando(true);
    try {
      const { data } = await apiProtected.get("cas/buscar/", { params: { nombre } });
      onChange("formula", data.molecularFormula);
      onChange("numeroCas", data.rn);
      // Compuesto nuevo: la estructura anterior ya no aplica
      onChange("mostrarEstructura", false);
      onChange("imagen", "");
      toast.success(`Compuesto encontrado: ${data.name}`);
    } catch (error) {
      toast.error(mensajeDeErrorApi(error));
    } finally {
      setBuscando(false);
    }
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
        <label>{"Nombre" + (esReactivo ? "(colocar en inglés el nombre CAS para usar el buscador automático, no tiene que ser el nombre final)" : "")} <Asterisco /></label>
        <input
          type="text"
          value={datos.name}
          onChange={(e) => onChange("name", e.target.value)}
          required
        />
      </div>
      <div className="element-content">
        <label>Fórmula química</label>
        <div className="input-con-boton">
          <input
            type="text"
            value={datos.formula}
            onChange={(e) => onChange("formula", e.target.value)}
          />
          {
            esReactivo && (
              <button
                type="button"
                className="btn-save"
                onClick={buscarPorNombreCas}
                disabled={buscando}
              >
                {buscando ? "Buscando..." : "Buscar con nombre CAS"}
              </button>
            )
          }
        </div>
      </div>

      <div className="element-content">
        <label>{esReactivo ? "Fecha de ingreso" : "Fecha de preparación"} <Asterisco /></label>
        <input
          type="date"
          value={datos.date1}
          onChange={(e) => onChange("date1", e.target.value)}
          required
        />
      </div>

      <div className="element-content">
        <label>Fecha de caducidad <Asterisco /></label>
        <input
          type="date"
          value={datos.date2}
          min={datos.date1}
          onChange={(e) => onChange("date2", e.target.value)}
          required
        />
      </div>

      <div className="element-content">
        <label>{esReactivo ? "Cantidad" : "Concentración"} <Asterisco /></label>
        <div className="concentracion">
          <input
            type="number"
            value={esReactivo ? datos.cantidad : datos.concentracion}
            onChange={esReactivo ? (e) => onChange("cantidad", e.target.value): (e) => onChange("concentracion", e.target.value)}
            min={0}
            step="0.01"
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
          <Asterisco />
        </div>
      </div>

      <div className="element-content">
        <label>Información del responsable <Asterisco /></label>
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

      {esReactivo && (
        <div className="element-content">
          <label>
            <input
              type="checkbox"
              checked={datos.mostrarEstructura}
              disabled={cargandoEstructura}
              onChange={handleCheckboxEstructura}
            />
            {cargandoEstructura ? "Buscando estructura..." : "Estructura química"}
            <p className="auth-desc">
              Incluir una imágen de la estructura química del reactivo, ocupa ingresar número CAS
            </p>
          </label>
          {datos.mostrarEstructura && datos.imagen && (
            <img
              className="estructura-svg"
              alt="Estructura química"
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(datos.imagen)}`}
            />
          )}
        </div>
      )}
    </div>
  );
}
