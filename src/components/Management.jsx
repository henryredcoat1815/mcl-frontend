import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import apiManager from "../utils/ApiManager";

/*   /datos de prueba segun eso ya puse datos reales
const MOCK_DATA = [
  { id: 1, nombre: "Acetona", cantidad: 3, tipo: "solucion" },
  { id: 2, nombre: "Alcohol", cantidad: 2, tipo: "solucion" },
  { id: 3, nombre: "Ácido Clorhídrico", cantidad: 4, tipo: "solucion" },
  { id: 4, nombre: "Hidróxido de Sodio", cantidad: 5, tipo: "reactivo" },
];
*/
export default function Dashboard() {
  const [etiquetas, setEtiquetas] = useState([]);
  const [error, setError] = useState("");

useEffect(() => {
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
}, []);
  const navigate = useNavigate();
  const [tipo, setTipo] = useState("solucion");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  const filtrados = etiquetas.filter(
  (item) =>
    item.tipo === tipo &&
    item.nombre.toLowerCase().includes(search.toLowerCase()),
);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const eliminarEtiqueta = async (item) => {
  if (!window.confirm(`¿Eliminar la etiqueta "${item.nombre}"?`)) {
    return;
  }

  const endpoint =
    item.tipo === "reactivo"
      ? `etiquetas/reactivos/${item.id}/`
      : `etiquetas/soluciones/${item.id}/`;

  try {
    await apiManager.delete(endpoint);

    setEtiquetas((etiquetasActuales) =>
      etiquetasActuales.filter((etiqueta) => etiqueta !== item),
    );

    setSelectedIds((ids) => ids.filter((id) => id !== item.id));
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
              <div>
                <div className="etiqueta-title">
                  {item.nombre} ({item.cantidad})
                </div>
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
                  <button
                    className="btn-action btn-print"
                    onClick={() =>
                     navigate("/print", {
                      state: {
                        etiquetaId: item.id,
                        tipoEtiqueta: item.tipo,
                        label: {
                          name: item.nombre,
                          formula: item.formula || "",
                          sampleId: `MCL-${String(item.id).padStart(4, "0")}`,
                          preparedDate: item.fecha_creacion || "",
                          headerText: item.tipo === "reactivo" ? "REACTIVO" : "SOLUCIÓN",
                         },
                        },
                      })
                    }
                  >
                    Imprimir
                  </button>
                </div>
              </div>

              <input
                type="checkbox"
                className="etiqueta-checkbox"
                checked={selectedIds.includes(item.id)}
                onChange={() => toggleSelect(item.id)}
              />
            </div>
          ))}
        </div>

        <div className="footer-print">
          <button className="btn-action btn-print">
            Imprimir seleccionadas
          </button>
        </div>
      </div>
    </div>
  );
}
