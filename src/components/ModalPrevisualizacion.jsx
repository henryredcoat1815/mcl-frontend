import React, { useEffect } from "react";

// Modal reutilizable para mostrar la previsualización SVG de una etiqueta.
// Props:
//   abierto   – si el modal está visible
//   cargando  – muestra "Cargando..." mientras llega el SVG
//   svg       – markup del SVG que devuelve el backend
//   titulo    – texto del encabezado
//   onCerrar  – función que cierra el modal
export default function ModalPrevisualizacion({ abierto, cargando = false, svg = "", titulo = "", onCerrar }) {
  // Cerrar con la tecla Escape
  useEffect(() => {
    if (!abierto) return;
    const manejarTecla = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div className="modal-overlay" onClick={onCerrar} role="presentation">
      <div
        className="modal-contenido"
        role="dialog"
        aria-modal="true"
        aria-label={`Vista previa de ${titulo}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-encabezado">
          <h3>Vista previa: {titulo}</h3>
          <button type="button" className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        </div>

        <div className="modal-cuerpo">
          {cargando || !svg ? (
            <p className="auth-desc">Cargando vista previa...</p>
          ) : (
            <img
              className="modal-etiqueta"
              alt={`Etiqueta de ${titulo}`}
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
