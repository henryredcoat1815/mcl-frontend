import { createContext, useState, useContext, useCallback, useMemo, useEffect } from "react";
import apiProtected from "../utils/ApiManager";

// Crear el contexto
export const AuthContext = createContext(null);

// Hook para consumir el contexto
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext debe usarse dentro de AuthProvider");
  }
  return context;
};

// Extrae un mensaje legible de un error de axios
const mensajeDeError = (error) => {
  if (error?.response) {
    return error.response.data?.detail || "Error del servidor";
  }
  return "No se recibió respuesta del servidor";
};

// Provider
export const AuthProvider = ({ children }) => {
  const [iniciadaSesion, setIniciadaSesion] = useState(false);
  // true mientras se verifica la sesión al cargar la app (evita parpadeos en recargas)
  const [cargandoSesion, setCargandoSesion] = useState(true);

  // Al montar (y por tanto en cada recarga), pregunta al backend si la cookie de sesión sigue válida.
  // Si el access_token expiró, el interceptor de ApiManager intenta renovarlo con el refresh_token.
  useEffect(() => {
    let activo = true;

    const verificarSesion = async () => {
      try {
        await apiProtected.get("verificar-sesion/");
        if (activo) setIniciadaSesion(true);
      } catch {
        if (activo) setIniciadaSesion(false);
      } finally {
        if (activo) setCargandoSesion(false);
      }
    };

    verificarSesion();
    return () => {
      activo = false; // evita actualizar estado si el componente se desmonta (StrictMode)
    };
  }, []);

  // Inicia sesión. El backend deja las cookies access_token / refresh_token en el navegador.
  const loginUser = useCallback(async (correoElectronico, password, remember = false) => {
    try {
      const response = await apiProtected.post("login/", {
        correoElectronico,
        password,
        remember,
      });
      setIniciadaSesion(true);
      return response.data;
    } catch (error) {
      setIniciadaSesion(false);
      throw new Error(mensajeDeError(error));
    }
  }, []);

  // Cierra sesión en el servidor y limpia el estado local.
  // No lanza error: aunque el servidor falle, la sesión local se cierra igual.
  const logoutUser = useCallback(async () => {
    try {
      await apiProtected.post("logout/");
    } catch (error) {
      console.error("No se pudo cerrar la sesión en el servidor:", mensajeDeError(error));
    } finally {
      setIniciadaSesion(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      iniciadaSesion,
      cargandoSesion,
      setIniciadaSesion,
      loginUser,
      logoutUser,
    }),
    [iniciadaSesion, cargandoSesion, loginUser, logoutUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
