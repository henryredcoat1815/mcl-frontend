// Extrae un mensaje legible de un error de axios.
// Soporta { error: "..." } (vistas de recuperación), { detail: "..." } (DRF)
// y { campo: ["mensaje"] } (validaciones de serializadores).
export function mensajeDeErrorApi(error) {
  const data = error?.response?.data;
  if (!error?.response) return "No se recibió respuesta del servidor";
  if (!data) return "Error del servidor";
  if (typeof data === "string") return data;
  if (data.error) return data.error;
  if (data.detail) return data.detail;
  const primero = Object.values(data)[0];
  return Array.isArray(primero) ? primero[0] : String(primero);
}
