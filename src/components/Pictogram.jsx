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

// Riesgos específicos dentro del cuadrante blanco: con pocos, letra grande;
// al aumentar la cantidad, la letra se reduce y se acomodan en 2 columnas.
// Misma lógica que _disposicion_especificos en el backend (etiqueta de vista previa)
const CENTRO_ESPECIFICOS = 155; // el bloque de riesgos se centra un poco abajo del cuadrante blanco
const SEPARACION_ESPECIFICOS = 6; // espacio entre abreviaturas de una misma fila
const ANCHO_LETRA = 0.72; // ancho estimado de una letra en negrita, en múltiplos del tamaño

function disposicionEspecificos(especiales) {
  const n = especiales.length;
  if (n === 0) return { tamano: 0, posiciones: [] };

  const cols = n <= 2 ? 1 : 2;
  const filas = [];
  for (let i = 0; i < n; i += cols) filas.push(especiales.slice(i, i + cols));

  // Cada fila se mide con sus propias abreviaturas, según el ancho real del rombo en esa altura
  const ajustar = (tamano) => {
    const separacion = tamano * 1.15;
    const inicio = CENTRO_ESPECIFICOS - (filas.length * separacion) / 2 + tamano * 0.8;
    const cabe = filas.every((fila, indice) => {
      const y = inicio + indice * separacion;
      const semiancho = 50 - Math.max(Math.abs(y - 150), Math.abs(y - 0.7 * tamano - 150));
      const anchos = fila.map((texto) => ANCHO_LETRA * tamano * texto.length);
      const total = anchos.reduce((a, b) => a + b, 0) + (fila.length > 1 ? SEPARACION_ESPECIFICOS : 0);
      return total <= 2 * (semiancho - 1);
    });
    return cabe ? { inicio, separacion } : null;
  };

  let tamano = 19;
  let ajuste = null;
  while (tamano >= 6) {
    ajuste = ajustar(tamano);
    if (ajuste) break;
    tamano -= 0.5;
  }
  if (!ajuste) {
    tamano = 6;
    ajuste = ajustar(tamano) || {
      inicio: CENTRO_ESPECIFICOS - (filas.length * tamano * 1.15) / 2 + tamano * 0.8,
      separacion: tamano * 1.15,
    };
  }

  const posiciones = [];
  filas.forEach((fila, indice) => {
    const y = ajuste.inicio + indice * ajuste.separacion;
    const anchos = fila.map((texto) => ANCHO_LETRA * tamano * texto.length);
    const total = anchos.reduce((a, b) => a + b, 0) + (fila.length > 1 ? SEPARACION_ESPECIFICOS : 0);
    let x = 100 - total / 2;
    fila.forEach((texto, i) => {
      posiciones.push({ x: x + anchos[i] / 2, y, texto });
      x += anchos[i] + SEPARACION_ESPECIFICOS;
    });
  });
  return { tamano, posiciones };
}

function textoEspecificos(especiales) {
  const { tamano, posiciones } = disposicionEspecificos(especiales);
  return posiciones.map((p, i) => (
    <text
      key={`${p.texto}-${i}`}
      x={p.x.toFixed(1)}
      y={p.y.toFixed(1)}
      textAnchor="middle"
      fontSize={tamano.toFixed(1)}
      fontWeight="700"
      fill="#111"
    >
      {p.texto}
    </text>
  ));
}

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
      {/* Riesgos específicos: la letra se ajusta según la cantidad */}
      {textoEspecificos(especificos)}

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