import axios from "axios";
//const API_URL = "Enlace de producción";
const API_URL = "http://127.0.0.1:8000/api/";

const createSilentAxios = () => {
  const instance = axios.create({
    baseURL: API_URL,
    withCredentials: true,
  });
  
  // Interceptor para silenciar errores 401
  instance.interceptors.response.use(
    response => response,
    error => {
      // Silenciar errores 401 (sesión no válida)
      if (error.response?.status === 401) {
        return Promise.reject(error);
      }
      // Mostrar otros errores
      console.error('Error de API:', error.response?.status, error.message);
      return Promise.reject(error);
    }
  );
  
  return instance;
};

export const apiPublic = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

export function getCookie(name) {
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (let i = 0; i < cookies.length; i++) {
    const [cookieName, cookieValue] = cookies[i].split('=');
    if (cookieName === name) return decodeURIComponent(cookieValue);
  }
  return null;
}

const apiProtected = createSilentAxios();

// Interceptor de respuesta para manejar expiración del access token
apiProtected.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry // Evitar bucles infinitos
    ) {
      originalRequest._retry = true;

      try {
        // Intentar refrescar usando cookie HTTP-only
        await axios.post(`${API_URL}token/refresh/`, null, {
          withCredentials: true,
          headers: {
            'X-CSRFToken': getCookie('csrftoken'),
          },
        });
        // Reintentar la request original
        return apiProtected(originalRequest);
      } catch (refreshError) {
        // ✅ MEJORADO: Completamente silencioso para errores 401
        if (refreshError?.response?.status !== 401) {
          console.error("Error al renovar sesión:", refreshError.response?.data?.detail || "Error desconocido");
        }
        // Los errores 401 son normales y no se muestran
      }
    }

    return Promise.reject(error);
  }
);

export default apiProtected;