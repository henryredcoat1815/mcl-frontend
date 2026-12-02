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
  { id: "salud", label: "Riesgo a la salud", value:0 },
  { id: "inflamabilidad", label: "Inflamabilidad", value: 0 },
  { id: "reactividad", label: "Reactividad", value: 0 },
];

const RIESGOS_ESPECIFICOS = [
  { id: "reacciona-agua", label: "Reacciona con agua" },
  { id: "oxidante", label: "Oxidante" },
  { id: "asfixiante", label: "Gas asfixiante simple" },
  { id: "radioactivo", label: "Radioactivo" },
  { id: "corrosivo", label: "Corrosivo" },
  { id: "biologico", label: "Riesgo biológico" },
  { id: "epidemiologico", label: "Riesgo epidemiológico" },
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

const COLORES_RIESGO = {
  salud: "#1d4ed8",          // azul
  inflamabilidad: "#dc2626", // rojo
  reactividad: "#facc15",    // amarillo
};

const ABREVIATURA_ESPECIFICA = {
  radioactivo: "R",
  corrosivo: "COR",
  biologico: "BIO",
  epidemiologico: "Xn Nocivo",
  "reacciona-agua": "W",
  oxidante: "OX",
  acido: "ACID",
  criogenico: "CRYO",
  asfixiante: "SA",
};

const normalizarNivel = (valor) => {
  const n = parseInt(valor, 10);
  return Number.isNaN(n) ? "–" : Math.min(4, Math.max(0, n));
};

export function RomboSVG({ valores }) {
  const especificos = valores.especial
    .map((id) => ABREVIATURA_ESPECIFICA[id])
    .filter(Boolean);

  // Cada cuadrante es un cuadrado rotado 45° (rombo) con media diagonal 50,
  // colocado en su posición dentro del rombo exterior.
  const cuadrantes = [
    { id: "inflamabilidad", cx: 100, cy: 50, color: COLORES_RIESGO.inflamabilidad, texto: "#fff", valor: normalizarNivel(valores.inflamabilidad) },
    { id: "salud", cx: 50, cy: 100, color: COLORES_RIESGO.salud, texto: "#fff", valor: normalizarNivel(valores.salud) },
    { id: "reactividad", cx: 150, cy: 100, color: COLORES_RIESGO.reactividad, texto: "#111", valor: normalizarNivel(valores.reactividad) },
  ];

  const rombo = (cx, cy) =>
    `${cx},${cy - 50} ${cx + 50},${cy} ${cx},${cy + 50} ${cx - 50},${cy}`;

  return (
    <svg viewBox="0 0 200 200" width="220" height="220" role="img" aria-label="Rombo de seguridad">
      {/* Cuadrante de riesgo específico (blanco, abajo) */}
      <polygon points={rombo(100, 150)} fill="#fff" stroke="#111" strokeWidth="3" />
      {/* Riesgos específicos en cuadrícula de 2 columnas (hasta 8) */}
      {especificos.map((t, i) => (
        <text
          key={t}
          x={i % 2 === 0 ? 88 : 112}
          y={132 + Math.floor(i / 2) * 11}
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="#111"
        >
          {t}
        </text>
      ))}

      {cuadrantes.map((c) => (
        <g key={c.id}>
          <polygon points={rombo(c.cx, c.cy)} fill={c.color} stroke="#111" strokeWidth="3" />
          <text x={c.cx} y={c.cy + 14} textAnchor="middle" fontSize="18" fontWeight="700" fill={c.texto}>
            {c.valor}
          </text>
        </g>
      ))}

      {/* Borde exterior */}
      <polygon points="100,0 200,100 100,200 0,100" fill="none" stroke="#111" strokeWidth="3" />
    </svg>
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
        <RomboSVG valores={valores} />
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
              placeholder="0-4"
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