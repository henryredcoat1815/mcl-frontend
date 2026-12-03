import React from "react";

// Botón azul cielo para previsualizar la etiqueta final.
// Es reutilizable: cualquier pantalla puede usarlo con su propio onClick.
export default function BotonVistaPrevia({ onClick, disabled = false, className = "" }) {
  return (
    <button
      type="button"
      className={`btn-vista-previa ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
    >
      Vista previa
    </button>
  );
}
