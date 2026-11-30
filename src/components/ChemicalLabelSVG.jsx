import React from 'react';

export default function ChemicalLabelSVG({ label }) {
  return (
    <svg
      viewBox="0 0 900 400"
      width="100%"
      height="100%"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', backgroundColor: '#ffffff' }}
    >
      {/* Marco exterior */}
      <rect
        x="2"
        y="2"
        width="896"
        height="396"
        rx="8"
        fill="#ffffff"
        stroke="#d1d5db"
        strokeWidth="3"
      />

      {/* Encabezado superior */}
      <text
        x="36"
        y="52"
        fontSize="18"
        fontWeight="700"
        fill="#166534"
        letterSpacing="0.5"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {label.headerText || 'MUESTRA DE LABORATORIO / DEMOSTRACIÓN'}
      </text>

      <text
        x="864"
        y="52"
        fontSize="22"
        fontWeight="800"
        fill="#111827"
        textAnchor="end"
        fontFamily="Inter, system-ui, sans-serif"
      >
        MCL
      </text>

      {/* Nombre del químico y Fórmula */}
      <text
        x="36"
        y="165"
        fontSize="68"
        fontWeight="800"
        fill="#111827"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {label.name}
      </text>

      <text
        x="864"
        y="165"
        fontSize="36"
        fontWeight="500"
        fill="#374151"
        textAnchor="end"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {label.formula}
      </text>

      {/* Línea divisoria */}
      <line x1="36" y1="220" x2="864" y2="220" stroke="#e5e7eb" strokeWidth="2" />

      {/* Metadatos inferiores: ID y Fecha */}
      <text
        x="36"
        y="265"
        fontSize="17"
        fontWeight="600"
        fill="#6b7280"
        fontFamily="Inter, system-ui, sans-serif"
      >
        ID DE LA MUESTRA
      </text>
      <text
        x="36"
        y="302"
        fontSize="26"
        fontWeight="700"
        fill="#111827"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {label.sampleId}
      </text>

      <text
        x="340"
        y="265"
        fontSize="17"
        fontWeight="600"
        fill="#6b7280"
        fontFamily="Inter, system-ui, sans-serif"
      >
        PREPARADO
      </text>
      <text
        x="340"
        y="302"
        fontSize="26"
        fontWeight="700"
        fill="#111827"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {label.preparedDate}
      </text>

      {/* Pie de etiqueta */}
      <text
        x="36"
        y="368"
        fontSize="17"
        fill="#6b7280"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {label.footerNote || 'Etiqueta ilustrativa • Consulte la Ficha de Datos de Seguridad (FDS) aprobada'}
      </text>
    </svg>
  );
}