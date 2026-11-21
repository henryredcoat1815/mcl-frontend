import React, { useState } from "react";
const CATALOGO_PICTOGRAMAS = [
  { id: "toxico", src: "/Picto/image7.png", label: "Tóxico" },
  { id: "peligro-salud", src: "/Picto/image2.png", label: "Peligro a la salud" },
  { id: "flamable", src: "/Picto/image3.png", label: "Flamable" },
  { id: "medio-ambiente", src: "/Picto/image4.png", label: "Peligro al medio ambiente" },
  { id: "grave-salud", src: "/Picto/image5.png", label: "Grave peligro a la salud" },
  { id: "corrosivo", src: "/Picto/image6.png", label: "Corrosivo" },
  { id: "oxidante", src: "/Picto/image1.png", label: "Oxidante" },
  { id: "gas-presion", src: "/Picto/image8.png", label: "Gas bajo presión" },
  { id: "explosivo", src: "/Picto/image9.png", label: "Explosivo" },
];

const CAMPOS_NIVEL = [
  { id: "salud", label: "Riesgo a la salud" },
  { id: "inflamabilidad", label: "Inflamabilidad" },
  { id: "reactividad", label: "Reactividad" },
];

const RIESGOS_ESPECIFICOS = [
  { id: "radioactivo", label: "Radioactivo" },
  { id: "corrosivo", label: "Corrosivo" },
  { id: "biologico", label: "Riesgo biológico" },
  { id: "epidemiologico", label: "Riesgo epidemiológico" },
  { id: "reacciona-agua", label: "Reacciona con agua" },
  { id: "oxidante", label: "Oxidante" },
  { id: "acido", label: "Ácido" },
  { id: "criogenico", label: "Criogénico" },
];

export function Pictogramas({ seleccionados, onChange }) {
  const togglePictograma = (id) => {
    onChange(
      seleccionados.includes(id)
        ? seleccionados.filter((item) => item !== id)
        : [...seleccionados, id],
    );
  };

  const primeraFila = CATALOGO_PICTOGRAMAS.slice(0, 6);
  const segundaFila = CATALOGO_PICTOGRAMAS.slice(6);

  const renderFila = (items) => (
    <div className="picto-content">
      {items.map((picto) => (
        <div className="picto-item">
        <label className=".picto-label"><img
          key={picto.id}
          src={picto.src}
          alt={picto.label}
          title={picto.label}
          onClick={() => togglePictograma(picto.id)}
          className={`img-picto ${
            seleccionados.includes(picto.id) ? "selected" : ""
          }`}
        />{picto.label}</label>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      {renderFila(primeraFila)}
      {renderFila(segundaFila)}
    </div>
  );
}

export function Rombo({ valores, onChange }) {
  const cambiarNivel = (campo, valor) => {
    onChange({ ...valores, [campo]: valor });
  };

  const toggleEspecial = (id) => {
    onChange({
      ...valores,
      especial: valores.especial.includes(id)
        ? valores.especial.filter((item) => item !== id)
        : [...valores.especial, id],
    });
  };

  return (
    <div className="rombo-content">
      <div className="rombo">
        <img src="/Picto/rombo.png" alt="Rombo de seguridad" />
      </div>

      <div className="rombo">
        {CAMPOS_NIVEL.map((campo) => (
          <React.Fragment key={campo.id}>
            <label htmlFor={`rombo-${campo.id}`}>{campo.label}</label>
            <input
              id={`rombo-${campo.id}`}
              type="number"
              min="0"
              max="4"
              value={valores[campo.id]}
              onChange={(e) => cambiarNivel(campo.id, e.target.value)}
              required
            />
          </React.Fragment>
        ))}
      </div>

      <div className="risk-esp">
        <span>Riesgo específico</span>
        {RIESGOS_ESPECIFICOS.map((riesgo) => (
          <label key={riesgo.id} className="auth-checkbox">
            <input
              type="checkbox"
              checked={valores.especial.includes(riesgo.id)}
              onChange={() => toggleEspecial(riesgo.id)}
            />
            {riesgo.label}
          </label>
        ))}
      </div>
    </div>
  );
}