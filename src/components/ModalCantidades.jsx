import React, { useEffect, useState } from "react";

const MAX_POR_ETIQUETA = 240;

// Pide cuántas etiquetas imprimir de cada etiqueta seleccionada.
// Props:
//   etiquetas   – [{ clave, nombre, tipo }] seleccionadas
//   onConfirmar – recibe [{ clave, cantidad }] cuando todas las cantidades son válidas
//   onCerrar    – cierra el modal sin continuar
// Se monta solo cuando hay una selección pendiente, así que el estado inicial
// se toma una sola vez al abrirse.
export default function ModalCantidades({ etiquetas = [], onConfirmar, onCerrar }) {
  const [cantidades, setCantidades] = useState(() =>
    Object.fromEntries(etiquetas.map((et) => [et.clave, "1"])),
  );
  const [error, setError] = useState("");

  // Cerrar con la tecla Escape
  useEffect(() => {
    const manejarTecla = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [onCerrar]);

  const cambiarCantidad = (clave, valor) => {
    setCantidades((prev) => ({ ...prev, [clave]: valor }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const resultado = [];
    for (const et of etiquetas) {
      const n = Number(cantidades[et.clave]);
      if (!Number.isInteger(n) || n < 1 || n > MAX_POR_ETIQUETA) {
        setError(`Indica una cantidad entre 1 y ${MAX_POR_ETIQUETA} para "${et.nombre}".`);
        return;
      }
      resultado.push({ clave: et.clave, cantidad: n });
    }
    onConfirmar(resultado);
  };

  return (
    <div className="modal-overlay" onClick={onCerrar} role="presentation">
      <div
        className="modal-contenido"
        role="dialog"
        aria-modal="true"
        aria-label="Cantidad de etiquetas a imprimir"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-encabezado">
          <h3>¿Cuántas etiquetas necesitas de cada una?</h3>
          <button type="button" className="modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        </div>

        <form className="modal-cuerpo modal-cantidades" onSubmit={handleSubmit}>
          {etiquetas.map((et) => (
            <div key={et.clave} className="modal-cantidad-fila">
              <label htmlFor={`cantidad-${et.clave}`}>
                <strong>{et.nombre}</strong>{" "}
                <span className={`etiqueta-tipo tipo-${et.tipo}`}>
                  {et.tipo === "reactivo" ? "Reactivo" : "Solución"}
                </span>
              </label>
              <input
                id={`cantidad-${et.clave}`}
                type="number"
                min="1"
                max={MAX_POR_ETIQUETA}
                step="1"
                value={cantidades[et.clave] ?? ""}
                onChange={(e) => cambiarCantidad(et.clave, e.target.value)}
                required
              />
            </div>
          ))}

          {error && <p role="alert" className="modal-error">{error}</p>}

          <div className="modal-acciones">
            <button type="button" className="btn-save btn-cancelar" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="btn-save">
              Continuar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
