import { createContext, useState, useContext, useCallback, useMemo } from "react";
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

  // Cierra sesión en el servidor y limpia el estado local
  const logoutUser = useCallback(async () => {
    try {
      const response = await apiProtected.post("logout/");
      return response.data;
    } catch (error) {
      throw new Error(mensajeDeError(error));
    } finally {
      setIniciadaSesion(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      iniciadaSesion,
      setIniciadaSesion,
      loginUser,
      logoutUser,
    }),
    [iniciadaSesion, loginUser, logoutUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
