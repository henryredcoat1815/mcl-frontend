import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import ChemicalLabelSVG from './ChemicalLabelSVG';
import ApiManager from '../utils/ApiManager';
const LABELS_PER_PAGE = 12; // 2 columnas x 6 filas (90x40mm)

const PAPER_SIZES = {
  A4: {
    key: 'A4',
    label: 'A4',
    widthMm: 210,
    heightMm: 297,
    displayLabel: 'A4 • 210 × 297 mm',
    aspectRatio: '210 / 297',
  },
  LETTER: {
    key: 'LETTER',
    label: 'Carta (Letter)',
    widthMm: 215.9,
    heightMm: 279.4,
    displayLabel: 'Carta • 215.9 × 279.4 mm',
    aspectRatio: '215.9 / 279.4',
  },
};

function formatSystemDateTime(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);

  const day = String(date.getDate()).padStart(2, '0');
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${day} ${month} ${year} • ${hours}:${minutes}`;
}

export default function PrintPreview() {
  const navigate = useNavigate();
  const location = useLocation();

  const [savedAt] = useState(() =>
    location.state?.savedAt
      ? formatSystemDateTime(location.state.savedAt)
      : formatSystemDateTime()
  );

  // Datos por defecto (Acetona) si se entra directo a la ruta sin pasar estado desde Generator/Management
  const labelData = location.state?.label || {
    name: 'Acetona',
    formula: 'C₃H₆O',
    sampleId: 'MCL-0248',
    preparedDate: '17 Oct 2026',
    headerText: 'MUESTRA DE LABORATORIO / DEMOSTRACIÓN',
    footerNote: 'Etiqueta ilustrativa • Consulte la Ficha de Datos de Seguridad (FDS) aprobada',
  };

  const [mode, setMode] = useState('multiple'); // 'single' | 'multiple'
  const [paperKey, setPaperKey] = useState('A4'); // 'A4' | 'LETTER'
  const [quantity, setQuantity] = useState(18);
  const [selectedPage, setSelectedPage] = useState('all'); // 'all' | número de página

  const currentPaper = PAPER_SIZES[paperKey] || PAPER_SIZES.A4;
  const activeQuantity = mode === 'single' ? 1 : Math.max(1, Number(quantity) || 1);
  const totalPages = Math.ceil(activeQuantity / LABELS_PER_PAGE);
  const unusedSlotsTotal = totalPages * LABELS_PER_PAGE - activeQuantity;

  // Construir arreglo de páginas con 12 espacios cada una
  const pages = Array.from({ length: totalPages }, (_, pageIndex) => {
    const startIdx = pageIndex * LABELS_PER_PAGE;
    const filledInPage = Math.min(LABELS_PER_PAGE, Math.max(0, activeQuantity - startIdx));
    const slots = Array.from({ length: LABELS_PER_PAGE }, (__, slotIdx) =>
      slotIdx < filledInPage ? labelData : null
    );
    return {
      pageNumber: pageIndex + 1,
      filledCount: filledInPage,
      slots,
    };
  });

  const visiblePages =
    selectedPage === 'all'
      ? pages
      : pages.filter((p) => p.pageNumber === Number(selectedPage));

  const handleQuantityChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setQuantity(isNaN(val) ? '' : Math.max(1, Math.min(240, val)));
    setSelectedPage('all');
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setSelectedPage('all');
    if (newMode === 'multiple' && (!quantity || quantity < 2)) {
      setQuantity(12);
    }
  };

  const handlePaperChange = (e) => {
    setPaperKey(e.target.value);
    setSelectedPage('all');
  };

  const handleExportPDF = async () => {
  const { tipoEtiqueta, etiquetaId } = location.state || {};

  if (!tipoEtiqueta || !etiquetaId) {
    toast.error("Abre la vista previa desde una etiqueta guardada.");
    return;
  }

  try {
    const response = await ApiManager.post(
      "etiquetas/exportar-pdf/",
      {
        tipo: tipoEtiqueta,
        etiqueta_id: etiquetaId,
        paper: currentPaper.key,
        quantity: activeQuantity,
      },
      { responseType: "blob" },
    );

    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${labelData.name}_${labelData.sampleId}.pdf`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success("PDF descargado.");
  } catch (error) {
    console.error("No se pudo generar el PDF:", error.response?.data ?? error.message);
    toast.error("No se pudo generar el PDF.");
  }
};

  return (
    <div className="print-page-container">
      {/* Breadcrumb */}
      <div className="print-breadcrumb">
        <span onClick={() => navigate('/management')} className="breadcrumb-link">
          Gestión de etiquetas
        </span>
        <span className="breadcrumb-sep">&rsaquo;</span>
        <span className="breadcrumb-current">Vista previa &amp; impresión</span>
      </div>

      {/* Encabezado principal */}
      <div className="print-header-row">
        <div>
          <h1 className="print-main-title">Impresión y prevista de etiqueta</h1>
          <p className="print-subtitle">
            Se ha guardado correctamente la etiqueta. Revise el diseño y prepare sus hojas de papel para la impresión
          </p>
        </div>
        <div className="print-status-meta">
          <span className="status-badge-saved">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Guardado exitosamente
          </span>
          <span className="status-timestamp">{savedAt}</span>
        </div>
      </div>

      {/* Grid principal de 2 columnas */}
      <div className="print-workspace-grid">
        {/* COLUMNA IZQUIERDA */}
        <aside className="print-sidebar">
          {/* Tarjeta 1: Etiqueta guardada */}
          <div className="print-card">
            <div className="print-card-header">
              <h3>Etiqueta guardada</h3>
              <span className="dim-tag">90 &times; 40 mm</span>
            </div>

            <div className="saved-label-preview-box">
              <ChemicalLabelSVG label={labelData} />
            </div>

            <button
              type="button"
              className="btn-outline-green"
              onClick={() => toast.info('Vista previa ampliada de etiqueta')}
            >
              Vista previa de la etiqueta
            </button>

            <p className="print-disclaimer">
              Ilustración • No constituye una guía de seguridad certificada
            </p>
          </div>

          {/* Tarjeta 2: Configuración */}
          <div className="print-card">
            <div className="print-card-header">
              <h3>Configuración</h3>
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="#6b7280" strokeWidth="2" fill="none">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
            </div>

            <label className="config-label">Modo</label>
            <div className="mode-toggle-group">
              <button
                type="button"
                className={`mode-btn ${mode === 'single' ? 'active' : ''}`}
                onClick={() => handleModeChange('single')}
              >
                Etiqueta única
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === 'multiple' ? 'active' : ''}`}
                onClick={() => handleModeChange('multiple')}
              >
                Múltiples etiquetas
              </button>
            </div>

            <div className="paper-select-block">
              <label htmlFor="paper-size-select" className="config-label">
                Tamaño de papel
              </label>
              <select
                id="paper-size-select"
                value={paperKey}
                onChange={handlePaperChange}
                className="paper-size-dropdown"
              >
                <option value="A4">A4 (210 &times; 297 mm)</option>
                <option value="LETTER">Carta / Letter (215.9 &times; 279.4 mm)</option>
              </select>
            </div>

            {mode === 'multiple' && (
              <div className="quantity-input-block">
                <label htmlFor="label-qty" className="config-label">
                  ¿Cuántas etiquetas necesitas imprimir?
                </label>
                <input
                  id="label-qty"
                  type="number"
                  min="1"
                  max="240"
                  value={quantity}
                  onChange={handleQuantityChange}
                  className="qty-number-input"
                />
                <span className="config-hint">Las etiquetas se ajustan de manera automática</span>
              </div>
            )}

            <hr className="config-divider" />

            <div className="sheet-specs-list">
              <span className="config-label">Hoja</span>
              <div className="spec-row">
                <span>Tamaño de hoja</span>
                <strong>{currentPaper.displayLabel}</strong>
              </div>
              <div className="spec-row">
                <span>Tamaño de etiqueta</span>
                <strong>90 &times; 40 mm</strong>
              </div>
              <div className="spec-row">
                <span>Acomodo</span>
                <strong>2 columns &times; 6 rows</strong>
              </div>
              <div className="spec-row">
                <span>Etiquetas por hoja</span>
                <strong>12</strong>
              </div>
            </div>

            <div className="summary-pill-green">
              <span>
                <strong>{activeQuantity}</strong> {activeQuantity === 1 ? 'etiqueta' : 'etiquetas'} &rarr;{' '}
                <strong>{totalPages}</strong> {totalPages === 1 ? 'página' : 'páginas'}
              </span>
            </div>
          </div>
        </aside>

        {/* COLUMNA DERECHA: Vista previa de hojas */}
        <section className="print-main-preview">
          <div className="print-card preview-card-full">
            <div className="preview-top-bar">
              <div className="preview-title-group">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="#166534" strokeWidth="2" fill="none">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                <h3>Vista previa de impresión</h3>
              </div>

              <div className="preview-controls">
                <span className="dim-tag">{currentPaper.label} &bull; Marco</span>
                <select
                  value={selectedPage}
                  onChange={(e) => setSelectedPage(e.target.value)}
                  className="page-select-dropdown"
                >
                  <option value="all">Todas las páginas ({totalPages})</option>
                  {pages.map((p) => (
                    <option key={p.pageNumber} value={p.pageNumber}>
                      Página {p.pageNumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Lienzo gris con hojas */}
            <div className="sheets-canvas-area">
              <div className="sheets-row">
                {visiblePages.map((page) => (
                  <div key={page.pageNumber} className="a4-sheet-wrapper">
                    <div className="a4-sheet-meta">
                      <strong>Página {page.pageNumber}</strong>
                      <span>{page.filledCount} de 12 Etiquetas</span>
                    </div>

                    <div
                      className="a4-paper-sheet"
                      style={{ aspectRatio: currentPaper.aspectRatio }}
                    >
                      {page.slots.map((slotLabel, idx) =>
                        slotLabel ? (
                          <div key={idx} className="sheet-label-slot">
                            <ChemicalLabelSVG label={slotLabel} />
                          </div>
                        ) : (
                          <div key={idx} className="sheet-empty-slot">
                            <span>Sin usar</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="canvas-legend">
                <span>
                  <i className="dot-green" /> {activeQuantity} Etiquetas
                </span>
                <span>
                  <i className="dot-gray" /> {unusedSlotsTotal} campos no utilizados
                </span>
              </div>
            </div>

            {/* Barra inferior de resumen y exportación */}
            <div className="preview-bottom-summary">
              <div className="stats-strip">
                <div className="stat-item">
                  <strong>{activeQuantity}</strong>
                  <span>Etiquetas</span>
                </div>
                <div className="stat-divider" />
                <div className="stat-item">
                  <strong>12</strong>
                  <span>por hoja</span>
                </div>
                <div className="stat-divider" />
                <div className="stat-item">
                  <strong>{totalPages}</strong>
                  <span>{totalPages === 1 ? 'Página' : 'Páginas'}</span>
                </div>
                <span className="format-ready-badge">Formato preparado</span>
              </div>

              <div className="scale-notice-box">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="#166534" strokeWidth="2" fill="none">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                <span>Imprimir a escala 100%</span>
              </div>

              <div className="export-action-row">
                <div>
                  <strong className="pdf-filename">
                    {labelData.name}_{labelData.sampleId}.pdf
                  </strong>
                  <p className="pdf-subtext">Descargar independientemente el archivo</p>
                </div>

                <button type="button" className="btn-export-pdf" onClick={handleExportPDF}>
                  Exportar / Imprimir PDF
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}