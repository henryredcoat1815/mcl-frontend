import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import ChemicalLabelSVG from './ChemicalLabelSVG';
import ModalPrevisualizacion from './ModalPrevisualizacion';
import ApiManager from '../utils/ApiManager';
import { mensajeDeErrorApi } from '../utils/mensajeDeErrorApi';

// Disposición en la hoja: mismo cálculo que LabelViews.py (disposicion_hoja)
const MARGEN_MM = 5; // margen de la hoja
const SEPARACION_MM = 4; // espacio entre etiquetas

// Cuántas celdas caben en la hoja y dónde empieza la primera (en mm)
function disposicionHoja(anchoHoja, altoHoja, anchoCelda, altoCelda) {
  const columnas = Math.max(1, Math.floor((anchoHoja - 2 * MARGEN_MM + SEPARACION_MM) / (anchoCelda + SEPARACION_MM)));
  const filas = Math.max(1, Math.floor((altoHoja - 2 * MARGEN_MM + SEPARACION_MM) / (altoCelda + SEPARACION_MM)));
  const anchoGrid = columnas * anchoCelda + (columnas - 1) * SEPARACION_MM;
  const altoGrid = filas * altoCelda + (filas - 1) * SEPARACION_MM;
  return {
    columnas,
    filas,
    porPagina: columnas * filas,
    x0: (anchoHoja - anchoGrid) / 2,
    y0: (altoHoja - altoGrid) / 2,
  };
}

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

// Solo se llega aquí desde los botones "Imprimir" o "Imprimir seleccionadas" de Management.
// Sin esa información en el estado de navegación, se regresa a la gestión de etiquetas.
export default function PrintPreview() {
  const location = useLocation();
  const lotes = location.state?.lotes;

  if (!Array.isArray(lotes) || lotes.length === 0) {
    return <Navigate to="/management" replace />;
  }

  return <ImpresionEtiquetas lotes={lotes} fechaGuardado={location.state?.savedAt} />;
}

function ImpresionEtiquetas({ lotes, fechaGuardado }) {
  const navigate = useNavigate();

  const [savedAt] = useState(() => formatSystemDateTime(fechaGuardado || new Date()));

  const esMultiple = lotes.length > 1;
  const [mode, setMode] = useState('multiple'); // 'single' | 'multiple' (solo con una etiqueta)
  const [paperKey, setPaperKey] = useState('A4'); // 'A4' | 'LETTER'
  const [quantity, setQuantity] = useState(18);
  const [selectedPage, setSelectedPage] = useState('all'); // 'all' | número de página
  const [vista, setVista] = useState('hojas'); // 'hojas' | 'pdf'
  const [svgs, setSvgs] = useState({}); // clave de lote -> SVG del backend
  const [svgsFallidos, setSvgsFallidos] = useState({}); // clave de lote -> true si no se pudo cargar
  const [medidas, setMedidas] = useState({}); // clave de lote -> { ancho_mm, alto_mm } del backend
  const [verEtiqueta, setVerEtiqueta] = useState(false);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [pdfUrl, setPdfUrl] = useState('');
  const [cargandoPdf, setCargandoPdf] = useState(false);

  const currentPaper = PAPER_SIZES[paperKey] || PAPER_SIZES.A4;

  // Cantidad de cada etiqueta cuando hay varias (texto del campo, editable en esta vista)
  const [cantidadesMulti, setCantidadesMulti] = useState(() =>
    Object.fromEntries(lotes.map((lote) => [lote.clave, String(lote.cantidad)]))
  );
  const cambiarCantidadLote = (clave, valor) =>
    setCantidadesMulti((prev) => ({ ...prev, [clave]: valor }));
  const cantidadDeLote = (clave) => {
    const n = parseInt(cantidadesMulti[clave], 10);
    return Number.isNaN(n) ? 1 : Math.max(1, Math.min(240, n));
  };

  // Con una sola etiqueta se usa el control de cantidad; con varias, cada una trae la suya
  const cantidadUnica = mode === 'single' ? 1 : Math.max(1, Number(quantity) || 1);
  const lotesEfectivos = esMultiple
    ? lotes.map((lote) => ({ ...lote, cantidad: cantidadDeLote(lote.clave) }))
    : lotes.map((lote) => ({ ...lote, cantidad: cantidadUnica }));
  const primerLote = lotes[0];

  // Tamaño físico de una etiqueta; mientras no llega, se usa el de 90 × 40 mm
  const medidasDe = (lote) => medidas[lote.clave] || { ancho_mm: 90, alto_mm: 40 };
  const textoMedida = (med) => `${Number(med.ancho_mm.toFixed(1))} × ${Number(med.alto_mm.toFixed(1))} mm`;

  // La celda es la etiqueta más grande de la impresión; cuántas caben depende de la hoja
  const etiquetasUsadas = lotesEfectivos.filter((l) => l.cantidad > 0);
  const celdaAncho = Math.max(...etiquetasUsadas.map((l) => medidasDe(l).ancho_mm));
  const celdaAlto = Math.max(...etiquetasUsadas.map((l) => medidasDe(l).alto_mm));
  const disposicion = disposicionHoja(currentPaper.widthMm, currentPaper.heightMm, celdaAncho, celdaAlto);
  const porPagina = disposicion.porPagina;

  const activeQuantity = lotesEfectivos.reduce((total, lote) => total + lote.cantidad, 0);
  const totalPages = Math.ceil(activeQuantity / porPagina);
  const unusedSlotsTotal = totalPages * porPagina - activeQuantity;

  // Lista plana de etiquetas en orden de impresión; cada una apunta a su lote
  const etiquetasPlanas = lotesEfectivos.flatMap((lote) =>
    Array.from({ length: lote.cantidad }, () => lote)
  );

  const pages = Array.from({ length: totalPages }, (_, pageIndex) => {
    const slice = etiquetasPlanas.slice(pageIndex * porPagina, (pageIndex + 1) * porPagina);
    return {
      pageNumber: pageIndex + 1,
      filledCount: slice.length,
      slots: Array.from({ length: porPagina }, (_, slotIdx) => slice[slotIdx] || null),
    };
  });

  const visiblePages =
    selectedPage === 'all'
      ? pages
      : pages.filter((p) => p.pageNumber === Number(selectedPage));

  // Carga la previsualización SVG de cada etiqueta seleccionada
  useEffect(() => {
    let cancelado = false;
    lotes.forEach(async (lote) => {
      try {
        // Sin sesión la etiqueta viaja completa (datos); con sesión se pide por id
        const { data } = lote.datos
          ? await ApiManager.post('etiquetas/previsualizar-datos/', {
              tipo: lote.tipoEtiqueta,
              datos: lote.datos,
            })
          : await ApiManager.get('etiquetas/previsualizar/', {
              params: { tipo: lote.tipoEtiqueta, etiqueta_id: lote.etiquetaId },
            });
        if (!cancelado) {
          setSvgs((prev) => ({ ...prev, [lote.clave]: data.svg }));
          setMedidas((prev) => ({
            ...prev,
            [lote.clave]: { ancho_mm: data.ancho_mm, alto_mm: data.alto_mm },
          }));
        }
      } catch (error) {
        if (!cancelado) {
          setSvgsFallidos((prev) => ({ ...prev, [lote.clave]: true }));
          toast.error(mensajeDeErrorApi(error));
        }
      }
    });
    return () => {
      cancelado = true;
    };
  }, [lotes]);

  // Pide el PDF con la configuración actual; se regenera al cambiar papel o cantidades
  // Sin sesión las etiquetas viajan completas (datos); con sesión se envía el id de la base
  const sinSesion = Boolean(primerLote.datos);
  const pdfRequest = sinSesion
    ? {
        url: 'etiquetas/exportar-pdf-datos/',
        body: {
          paper: currentPaper.key,
          etiquetas: lotesEfectivos.map((lote) => ({
            tipo: lote.tipoEtiqueta,
            datos: lote.datos,
            quantity: lote.cantidad,
          })),
        },
      }
    : {
        url: 'etiquetas/exportar-pdf/',
        body: esMultiple
          ? {
              paper: currentPaper.key,
              etiquetas: lotesEfectivos.map((lote) => ({
                tipo: lote.tipoEtiqueta,
                etiqueta_id: lote.etiquetaId,
                quantity: lote.cantidad,
              })),
            }
          : {
              paper: currentPaper.key,
              tipo: primerLote.tipoEtiqueta,
              etiqueta_id: primerLote.etiquetaId,
              quantity: activeQuantity,
            },
      };
  const pdfKey = JSON.stringify(pdfRequest);

  useEffect(() => {
    let cancelado = false;
    const temporizador = setTimeout(async () => {
      setCargandoPdf(true);
      try {
        const { url, body } = JSON.parse(pdfKey);
        const { data } = await ApiManager.post(url, body, {
          responseType: 'blob',
        });
        if (!cancelado) setPdfBlob(data);
      } catch (error) {
        if (!cancelado) {
          console.error('No se pudo generar la vista previa del PDF:', error.response?.data ?? error.message);
          toast.error('No se pudo generar la vista previa del PDF.');
        }
      } finally {
        if (!cancelado) setCargandoPdf(false);
      }
    }, 400);
    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [pdfKey]);

  // URL temporal del blob del PDF, liberada al cambiar o al salir
  useEffect(() => {
    if (!pdfBlob) return undefined;
    const url = URL.createObjectURL(pdfBlob);
    setPdfUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pdfBlob]);

  const svgUrl = (lote) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgs[lote.clave])}`;

  // Posición (en mm, desde la esquina superior izquierda de la hoja) del espacio idx de la página
  const posicionCelda = (idx) => {
    const columna = idx % disposicion.columnas;
    const fila = Math.floor(idx / disposicion.columnas);
    return {
      x: disposicion.x0 + columna * (celdaAncho + SEPARACION_MM),
      y: disposicion.y0 + fila * (celdaAlto + SEPARACION_MM),
      ancho: celdaAncho,
      alto: celdaAlto,
    };
  };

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

  const handleExportPDF = () => {
    if (!pdfBlob) {
      toast.info('Espera a que se genere el PDF.');
      return;
    }

    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = esMultiple
      ? 'etiquetas_MCL.pdf'
      : `${primerLote.label.name}_${primerLote.label.sampleId}.pdf`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success('PDF descargado.');
  };

  const nombreArchivo = esMultiple
    ? 'etiquetas_MCL.pdf'
    : `${primerLote.label.name}_${primerLote.label.sampleId}.pdf`;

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
            Revise el diseño y prepare sus hojas de papel para la impresión
          </p>
        </div>
        <div className="print-status-meta">
          <span className="status-badge-saved">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {esMultiple ? `${lotes.length} etiquetas seleccionadas` : 'Guardado exitosamente'}
          </span>
          <span className="status-timestamp">{savedAt}</span>
        </div>
      </div>

      {/* Grid principal de 2 columnas */}
      <div className="print-workspace-grid">
        {/* COLUMNA IZQUIERDA */}
        <aside className="print-sidebar">
          {/* Tarjeta 1: Etiqueta(s) */}
          <div className="print-card">
            <div className="print-card-header">
              <h3>{esMultiple ? 'Etiquetas seleccionadas' : 'Etiqueta guardada'}</h3>
              {!esMultiple && (
                <span className="dim-tag">
                  {medidas[primerLote.clave]
                    ? textoMedida(medidas[primerLote.clave])
                    : 'Cargando medidas...'}
                </span>
              )}
            </div>

            {lotesEfectivos.map((lote) => (
              <div key={lote.clave} className="lote-preview">
                <div className="saved-label-preview-box">
                  {svgs[lote.clave] ? (
                    <img
                      className="label-img-preview"
                      src={svgUrl(lote)}
                      alt={`Etiqueta de ${lote.label.name}`}
                    />
                  ) : svgsFallidos[lote.clave] ? (
                    <p className="auth-desc">No se pudo cargar la vista previa de la etiqueta.</p>
                  ) : (
                    <p className="auth-desc">Cargando vista previa...</p>
                  )}
                </div>
                {esMultiple && (
                  <p className="lote-nombre">
                    {lote.label.name}
                    {medidas[lote.clave] && <> · {textoMedida(medidas[lote.clave])}</>}
                  </p>
                )}
              </div>
            ))}

            {!esMultiple && (
              <button
                type="button"
                className="btn-outline-green"
                onClick={() => setVerEtiqueta(true)}
              >
                Vista previa de la etiqueta
              </button>
            )}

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

            {!esMultiple && (
              <>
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
              </>
            )}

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

            {!esMultiple && mode === 'multiple' && (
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

            {esMultiple && (
              <div className="cantidades-lotes">
                <span className="config-label">Cantidad por etiqueta</span>
                {lotes.map((lote) => (
                  <div key={lote.clave} className="cantidad-lote-fila">
                    <span>{lote.label.name}</span>
                    <input
                      type="number"
                      min="1"
                      max="240"
                      value={cantidadesMulti[lote.clave]}
                      onChange={(e) => cambiarCantidadLote(lote.clave, e.target.value)}
                      className="cantidad-lote-input"
                      aria-label={`Cantidad de ${lote.label.name}`}
                    />
                  </div>
                ))}
                {activeQuantity > 240 && (
                  <span className="config-hint cantidad-excedida">
                    El máximo es 240 etiquetas por impresión.
                  </span>
                )}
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
                <span>{esMultiple ? 'Celda (etiqueta más grande)' : 'Tamaño de etiqueta'}</span>
                <strong>
                  {esMultiple
                    ? textoMedida({ ancho_mm: celdaAncho, alto_mm: celdaAlto })
                    : medidas[primerLote.clave]
                      ? textoMedida(medidas[primerLote.clave])
                      : '—'}
                </strong>
              </div>
              <div className="spec-row">
                <span>Acomodo</span>
                <strong>{disposicion.columnas} columnas &times; {disposicion.filas} filas</strong>
              </div>
              <div className="spec-row">
                <span>Etiquetas por hoja</span>
                <strong>{porPagina}</strong>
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

        {/* COLUMNA DERECHA: Vista previa de hojas y PDF */}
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
                <div className="preview-tabs">
                  <button
                    type="button"
                    className={`preview-tab ${vista === 'hojas' ? 'active' : ''}`}
                    onClick={() => setVista('hojas')}
                  >
                    Hojas
                  </button>
                  <button
                    type="button"
                    className={`preview-tab ${vista === 'pdf' ? 'active' : ''}`}
                    onClick={() => setVista('pdf')}
                  >
                    PDF
                  </button>
                </div>
              </div>

              <div className="preview-controls">
                <span className="dim-tag">{currentPaper.label} &bull; Marco</span>
                {vista === 'hojas' && (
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
                )}
              </div>
            </div>

            {vista === 'hojas' ? (
              <div className="sheets-canvas-area">
                <div className="sheets-row">
                  {visiblePages.map((page) => (
                    <div key={page.pageNumber} className="a4-sheet-wrapper">
                      <div className="a4-sheet-meta">
                        <strong>Página {page.pageNumber}</strong>
                        <span>{page.filledCount} de {porPagina} Etiquetas</span>
                      </div>

                      <div
                        className="a4-paper-sheet"
                        style={{
                          aspectRatio: currentPaper.aspectRatio,
                          padding: 0,
                          display: 'block',
                          position: 'relative',
                          overflow: 'hidden',
                        }}
                      >
                        {page.slots.map((slotLote, idx) => {
                          const { x, y, ancho, alto } = posicionCelda(idx);
                          const celda = {
                            left: `${(x / currentPaper.widthMm) * 100}%`,
                            top: `${(y / currentPaper.heightMm) * 100}%`,
                            width: `${(ancho / currentPaper.widthMm) * 100}%`,
                            height: `${(alto / currentPaper.heightMm) * 100}%`,
                          };

                          if (!slotLote) {
                            return (
                              <div key={idx} className="sheet-empty-slot" style={{ ...celda, position: 'absolute' }}>
                                <span>Sin usar</span>
                              </div>
                            );
                          }

                          // La etiqueta se dibuja a su tamaño real y centrada en la celda, igual que en el PDF
                          const med = medidasDe(slotLote);
                          const etiqueta = {
                            left: `${((ancho - med.ancho_mm) / 2 / ancho) * 100}%`,
                            top: `${((alto - med.alto_mm) / 2 / alto) * 100}%`,
                            width: `${(med.ancho_mm / ancho) * 100}%`,
                            height: `${(med.alto_mm / alto) * 100}%`,
                          };

                          return (
                            <div key={idx} style={{ ...celda, position: 'absolute' }}>
                              <div style={{ ...etiqueta, position: 'absolute' }}>
                                {svgs[slotLote.clave] ? (
                                  <img className="label-img" src={svgUrl(slotLote)} alt="" />
                                ) : (
                                  <ChemicalLabelSVG label={slotLote.label} />
                                )}
                              </div>
                            </div>
                          );
                        })}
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
            ) : (
              <div className="pdf-preview-area">
                {cargandoPdf && <p className="auth-desc">Generando vista previa del PDF...</p>}
                {pdfUrl ? (
                  <iframe className="pdf-preview-frame" title="Vista previa del PDF" src={pdfUrl} />
                ) : (
                  !cargandoPdf && <p className="auth-desc">Aún no hay vista previa del PDF.</p>
                )}
              </div>
            )}

            {/* Barra inferior de resumen y exportación */}
            <div className="preview-bottom-summary">
              <div className="stats-strip">
                <div className="stat-item">
                  <strong>{activeQuantity}</strong>
                  <span>Etiquetas</span>
                </div>
                <div className="stat-divider" />
                <div className="stat-item">
                  <strong>{porPagina}</strong>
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
                  <strong className="pdf-filename">{nombreArchivo}</strong>
                  <p className="pdf-subtext">Descargar independientemente el archivo</p>
                </div>

                <button
                  type="button"
                  className="btn-export-pdf"
                  onClick={handleExportPDF}
                  disabled={!pdfBlob}
                >
                  Exportar / Imprimir PDF
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {!esMultiple && (
        <ModalPrevisualizacion
          abierto={verEtiqueta}
          cargando={!svgs[primerLote.clave]}
          svg={svgs[primerLote.clave] || ''}
          titulo={primerLote.label.name}
          onCerrar={() => setVerEtiqueta(false)}
        />
      )}
    </div>
  );
}
