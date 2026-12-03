// Etiquetas guardadas en el navegador (sin sesión).
// Cada etiqueta usa los mismos nombres de campo que la API (nombre_reactivo, fecha_ingreso, ...),
// así las tarjetas, el formulario de edición y la impresión la manejan igual.

const CLAVE = "mcl_etiquetas_locales";

const vacio = () => ({ ultimoId: 0, reactivo: [], solucion: [] });

function leer() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    return datos && typeof datos === "object" ? { ...vacio(), ...datos } : vacio();
  } catch {
    return vacio();
  }
}

function guardar(datos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch {
    throw new Error("No hay espacio suficiente en el navegador para guardar la etiqueta.");
  }
}

const hoyISO = () => new Date().toISOString().slice(0, 10);

export function listarEtiquetasLocales(tipo) {
  return leer()[tipo];
}

export function crearEtiquetaLocal(tipo, datos) {
  const almacen = leer();
  almacen.ultimoId += 1;
  const etiqueta = { ...datos, id: almacen.ultimoId, fecha_creacion: hoyISO() };
  almacen[tipo] = [...almacen[tipo], etiqueta];
  guardar(almacen);
  return etiqueta;
}

export function actualizarEtiquetaLocal(tipo, id, datos) {
  const almacen = leer();
  almacen[tipo] = almacen[tipo].map((etiqueta) =>
    etiqueta.id === id ? { ...etiqueta, ...datos, id } : etiqueta
  );
  guardar(almacen);
}

export function eliminarEtiquetaLocal(tipo, id) {
  const almacen = leer();
  almacen[tipo] = almacen[tipo].filter((etiqueta) => etiqueta.id !== id);
  guardar(almacen);
}
