import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import BotonVistaPrevia from "./BotonVistaPrevia";
import ModalPrevisualizacion from "./ModalPrevisualizacion";
import ModalCantidades from "./ModalCantidades";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";
import { toast } from "react-toastify";
import apiManager from "../utils/ApiManager";
import { useAuthContext } from "../context/AuthContext";
import {
  listarEtiquetasLocales,
  eliminarEtiquetaLocal,
} from "../utils/etiquetasLocales";

/*   /datos de prueba segun eso ya puse datos reales
const MOCK_DATA = [
  { id: 1, nombre: "Acetona", cantidad: 3, tipo: "solucion" },
  { id: 2, nombre: "Alcohol", cantidad: 2, tipo: "solucion" },
  { id: 3, nombre: "Ácido Clorhídrico", cantidad: 4, tipo: "solucion" },
  { id: 4, nombre: "Hidróxido de Sodio", cantidad: 5, tipo: "reactivo" },
];
*/
// ---------- Helpers de la tarjeta ----------
// Las fechas llegan como "YYYY-MM-DD" (o con hora): se muestran como DD/MM/YYYY
const formatearFecha = (fecha) => {
  if (!fecha) return "—";
  const [anio, mes, dia] = fecha.split("T")[0].split("-");
  return `${dia}/${mes}/${anio}`;
};

// Reactivos usan "cantidad"; soluciones usan "concentracion"
const cantidadDe = (item) => {
  const valor = item.tipo === "reactivo" ? item.cantidad : item.concentracion;
  if (valor === undefined || valor === null || valor === "") return "—";
  return `${Number(valor)} ${item.unidad || ""}`.trim();
};

// El rombo se guarda en rombo_seg: objeto si estaba activo, [] si no
const tieneRombo = (item) =>
  Boolean(item.rombo_seg) && typeof item.rombo_seg === "object" && !Array.isArray(item.rombo_seg);

const estadoCaducidad = (fecha) => {
  if (!fecha) return { clase: "", texto: "" };
  const [anio, mes, dia] = fecha.split("T")[0].split("-").map(Number);
  const caduca = new Date(anio, mes - 1, dia);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const dias = Math.round((caduca - hoy) / 86400000);

  if (dias < 0) return { clase: "caducada", texto: "Caducada" };
  if (dias === 0) return { clase: "por-caducar", texto: "Caduca hoy" };
  if (dias <= 30) return { clase: "por-caducar", texto: `Caduca en ${dias} días` };
  return { clase: "vigente", texto: "Vigente" };
};

// Clave única por etiqueta: reactivos y soluciones pueden compartir id
const claveDe = (item) => `${item.tipo}-${item.id}`;

// Datos que necesita la vista de impresión para una etiqueta.
// Sin sesión (conDatos) la etiqueta viaja completa, porque el backend no la tiene guardada.
const construirLote = (item, cantidad, conDatos = false) => ({
  clave: claveDe(item),
  etiquetaId: item.id,
  tipoEtiqueta: item.tipo,
  cantidad,
  ...(conDatos ? { datos: item } : {}),
  label: {
    name: item.nombre,
    formula: item.formula || "",
    sampleId: `MCL-${String(item.id).padStart(4, "0")}`,
    preparedDate:
      (item.tipo === "reactivo" ? item.fecha_ingreso : item.fecha_preparacion) || "",
    headerText: item.tipo === "reactivo" ? "REACTIVO" : "SOLUCIÓN",
  },
});

export default function Dashboard() {
  const [etiquetas, setEtiquetas] = useState([]);
  const [error, setError] = useState("");

const { iniciadaSesion, cargandoSesion } = useAuthContext();

// Con sesión, las etiquetas vienen de la API; sin sesión, del navegador
useEffect(() => {
  if (cargandoSesion) return;
  if (!iniciadaSesion) {
    setEtiquetas([
      ...listarEtiquetasLocales("reactivo").map((item) => ({
        ...item,
        nombre: item.nombre_reactivo,
        tipo: "reactivo",
      })),
      ...listarEtiquetasLocales("solucion").map((item) => ({
        ...item,
        nombre: item.nombre_sol,
        tipo: "solucion",
      })),
    ]);
    return;
  }
  Promise.all([
    apiManager.get("etiquetas/reactivos/"),
    apiManager.get("etiquetas/soluciones/"),
  ])
    .then(([reactivos, soluciones]) => {
      setEtiquetas([
        ...reactivos.data.map((item) => ({
          ...item,
          nombre: item.nombre_reactivo,
          tipo: "reactivo",
        })),
        ...soluciones.data.map((item) => ({
          ...item,
          nombre: item.nombre_sol,
          tipo: "solucion",
        })),
      ]);
    })
    .catch(() => setError("No se pudieron cargar las etiquetas."));
}, [iniciadaSesion, cargandoSesion]);
  const navigate = useNavigate();
  const [tipo, setTipo] = useState("solucion");
  const [search, setSearch] = useState("");
  const [selectedKeys, setSelectedKeys] = useState([]);
  // Etiquetas seleccionadas esperando la cantidad de cada una (null = modal cerrado)
  const [seleccionPendiente, setSeleccionPendiente] = useState(null);
  const [previa, setPrevia] = useState({ abierto: false, cargando: false, svg: "", titulo: "" });

  const cerrarPrevia = () => setPrevia((p) => ({ ...p, abierto: false }));

  // Pide al backend el SVG de la etiqueta y lo muestra en el modal
  const abrirVistaPrevia = async (item) => {
    setPrevia({ abierto: true, cargando: true, svg: "", titulo: item.nombre });
    try {
      // Con sesión el backend busca la etiqueta; sin sesión se envían sus datos
      const { data } = iniciadaSesion
        ? await apiManager.get("etiquetas/previsualizar/", {
            params: { tipo: item.tipo, etiqueta_id: item.id },
          })
        : await apiManager.post("etiquetas/previsualizar-datos/", {
            tipo: item.tipo,
            datos: item,
          });
      setPrevia((p) => ({ ...p, cargando: false, svg: data.svg }));
    } catch (error) {
      setPrevia({ abierto: false, cargando: false, svg: "", titulo: "" });
      toast.error(mensajeDeErrorApi(error));
    }
  };

  // Lleva a la vista de impresión con una sola etiqueta
  const abrirPrint = (item) =>
    navigate("/print", { state: { lotes: [construirLote(item, 1, !iniciadaSesion)] } });

  const seleccionadas = etiquetas.filter((item) => selectedKeys.includes(claveDe(item)));

  // Una etiqueta se imprime directo; con varias se pide cuántas de cada una
  const imprimirSeleccionadas = () => {
    if (seleccionadas.length === 0) {
      toast.info("Selecciona al menos una etiqueta para imprimir.");
      return;
    }
    if (seleccionadas.length === 1) {
      abrirPrint(seleccionadas[0]);
      return;
    }
    setSeleccionPendiente(seleccionadas);
  };

  const confirmarCantidades = (cantidades) => {
    const lotes = seleccionPendiente.map((item) =>
      construirLote(
        item,
        cantidades.find((c) => c.clave === claveDe(item)).cantidad,
        !iniciadaSesion,
      ),
    );
    setSeleccionPendiente(null);
    navigate("/print", { state: { lotes } });
  };

  const filtrados = etiquetas.filter(
  (item) =>
    item.tipo === tipo &&
    item.nombre.toLowerCase().includes(search.toLowerCase()),
);

  const toggleSelect = (clave) => {
    setSelectedKeys((prev) =>
      prev.includes(clave) ? prev.filter((k) => k !== clave) : [...prev, clave],
    );
  };

  const eliminarEtiqueta = async (item) => {
  const { isConfirmed } = await Swal.fire({
    title: "¿Eliminar etiqueta?",
    text: `Se eliminará la etiqueta "${item.nombre}". Esta acción no se puede revertir.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#dc3545",
    cancelButtonColor: "#6c757d",
    reverseButtons: true,
  });
  if (!isConfirmed) {
    return;
  }

  const endpoint =
    item.tipo === "reactivo"
      ? `etiquetas/reactivos/${item.id}/`
      : `etiquetas/soluciones/${item.id}/`;

  try {
    if (iniciadaSesion) {
      await apiManager.delete(endpoint);
    } else {
      eliminarEtiquetaLocal(item.tipo, item.id);
    }

    setEtiquetas((etiquetasActuales) =>
      etiquetasActuales.filter((etiqueta) => etiqueta !== item),
    );

    setSelectedKeys((keys) => keys.filter((k) => k !== claveDe(item)));
  } catch (error) {
    setError("No se pudo eliminar la etiqueta.");
    console.error(
      "Error al eliminar:",
      error.response?.data ?? error.message,
    );
  }
};

  return (
    <div className="page-with-sidebar">
      <Sidebar />

      <div className="auth-wrapped">
        <div className="auth-card-faded-title">
          <h2>Gestión de etiquetas</h2>
          
        </div>
        {error && <p role="alert">{error}</p>}
        <input
          type="text"
          className="search-bar"
          placeholder="Buscar reactivos/soluciones"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="selector">
          <button
            type="button"
            className={tipo === "reactivo" ? "selected" : ""}
            onClick={() => setTipo("reactivo")}
          >
            Reactivos
          </button>
          <button
            type="button"
            className={tipo === "solucion" ? "selected" : ""}
            onClick={() => setTipo("solucion")}
          >
            Soluciones
          </button>
        </div>

        <div className="cards-container">
          {filtrados.map((item) => (
            <div key={item.id} className="etiqueta-card">
              <div className="etiqueta-info">
                <div className="etiqueta-title">
                  {item.nombre}
                  <span className={`etiqueta-tipo tipo-${item.tipo}`}>
                    {item.tipo === "reactivo" ? "Reactivo" : "Solución"}
                  </span>
                </div>
                <ul className="etiqueta-datos">
                  <li><strong>Fórmula:</strong> {item.formula || "—"}</li>
                  <li>
                    <strong>{item.tipo === "reactivo" ? "Cantidad" : "Concentración"}:</strong>{" "}
                    {cantidadDe(item)}
                  </li>
                  {item.tipo === "reactivo" && (
                    <li><strong>Número CAS:</strong> {item.num_cas || "—"}</li>
                  )}
                  <li><strong>Pictogramas:</strong> {(item.pictogramas || []).length}</li>
                  <li>
                    <strong>Rombo:</strong> {tieneRombo(item) ? "Sí" : "No"}
                  </li>
                  {item.tipo === "reactivo" && (
                    <li><strong>Estructura:</strong> {item.image ? "Sí" : "No"}</li>
                  )}
                  <li><strong>Responsable:</strong> {item.responsable || "—"}</li>
                  {item.tipo === "solucion" && (
                    <li className="etiqueta-datos-ancho">
                      <strong>Sustancias:</strong> {item.sustancias || "—"}
                    </li>
                  )}
                  <li
                    className="etiqueta-datos-ancho"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                    title={item.recomendaciones || ""}
                  >
                    <strong>Recomendaciones:</strong> {item.recomendaciones || "—"}
                  </li>
                  <li><strong>Creada:</strong> {formatearFecha(item.fecha_creacion)}</li>
                  <li>
                    <strong>Caduca:</strong> {formatearFecha(item.fecha_caducidad)}{" "}
                    {item.fecha_caducidad && (
                      <span className={`estado-caducidad ${estadoCaducidad(item.fecha_caducidad).clase}`}>
                        {estadoCaducidad(item.fecha_caducidad).texto}
                      </span>
                    )}
                  </li>
                </ul>
                <div className="etiqueta-actions">
                  <button
                    className="btn-action btn-edit"
                    onClick={() =>
                      navigate("/edit", {
                        state: { etiquetaEditar: item, tipoEtiqueta: tipo },
                      })
                    }
                  >
                    Editar
                  </button>
                  <button className="btn-action btn-delete" onClick={() => eliminarEtiqueta(item)}>
                    Eliminar
                  </button>
                  <BotonVistaPrevia onClick={() => abrirVistaPrevia(item)} />
                  <button className="btn-action btn-print" onClick={() => abrirPrint(item)}>
                    Imprimir
                  </button>
                </div>
              </div>

              <input
                type="checkbox"
                className="etiqueta-checkbox"
                checked={selectedKeys.includes(claveDe(item))}
                onChange={() => toggleSelect(claveDe(item))}
              />
            </div>
          ))}
        </div>

        <div className="footer-print">
          <button className="btn-action btn-print" onClick={imprimirSeleccionadas}>
            Imprimir seleccionadas
          </button>
        </div>

        <ModalPrevisualizacion
          abierto={previa.abierto}
          cargando={previa.cargando}
          svg={previa.svg}
          titulo={previa.titulo}
          onCerrar={cerrarPrevia}
        />

        {seleccionPendiente && (
          <ModalCantidades
            etiquetas={seleccionPendiente.map((item) => ({
              clave: claveDe(item),
              nombre: item.nombre,
              tipo: item.tipo,
            }))}
            onConfirmar={confirmarCantidades}
            onCerrar={() => setSeleccionPendiente(null)}
          />
        )}
      </div>
    </div>
  );
}
