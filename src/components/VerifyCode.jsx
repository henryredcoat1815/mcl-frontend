import React, { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiPublic } from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";

const CODE_LENGTH = 6;
const INITIAL_SECONDS = 5 * 60; // 5 minutos = 300 segundos

export default function VerifyCode() {
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [verificando, setVerificando] = useState(false);
  const inputsRef = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft]);

  // Solo se puede llegar aquí desde "Recuperar contraseña" (ForgotPassword)
  if (!location.state?.desdeRecuperacion || !email) {
    return <Navigate to="/forgot-password" replace />;
  }

  const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const handleChange = (index, value) => {
    const cleanValue = value.replace(/\s+/g, "");
    if (!cleanValue) {
      const updated = [...digits];
      updated[index] = "";
      setDigits(updated);
      return;
    }

    if (cleanValue.length > 1) {
      const chars = cleanValue.slice(0, CODE_LENGTH).split("");
      const updated = Array(CODE_LENGTH).fill("");
      chars.forEach((char, idx) => {
        updated[idx] = char;
      });
      setDigits(updated);
      const nextIndex = Math.min(chars.length, CODE_LENGTH - 1);
      inputsRef.current[nextIndex]?.focus();
      return;
    }

    const updated = [...digits];
    updated[index] = cleanValue;
    setDigits(updated);

    if (index < CODE_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleResendCode = async () => {
    if (secondsLeft > 0) return;
    try {
      await apiPublic.post("reset/enviar-codigo/", { email });
      setDigits(Array(CODE_LENGTH).fill(""));
      setSecondsLeft(INITIAL_SECONDS);
      inputsRef.current[0]?.focus();
      toast.success("Te enviamos un nuevo código.");
    } catch (error) {
      toast.error(mensajeDeErrorApi(error));
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < CODE_LENGTH) {
      toast.error("Ingresa los 6 dígitos del código.");
      return;
    }

    setVerificando(true);
    try {
      await apiPublic.post("reset/verificar-codigo/", { email, code });
      // Solo aquí se permite pasar a /reset-password
      navigate("/reset-password", { state: { email, verificado: true } });
    } catch (error) {
      toast.error(mensajeDeErrorApi(error));
    } finally {
      setVerificando(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-faded-title">
        <h2>My Chemical Label®</h2>
        <p className="auth-sub-brand">4C®</p>
      </div>

      <div className="auth-card">
        <div className="verify-icon-badge">
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>

        <h3 className="verify-centered">Revisa tu correo</h3>
        <p className="auth-desc verify-centered">
          {email
            ? `Ingresa el código de verificación enviado a ${email}.`
            : "Ingresa el código de verificación que enviamos a tu correo."}
        </p>

        <form onSubmit={handleVerify}>
          <div className="otp-grid">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputsRef.current[index] = el)}
                type="text"
                inputMode="text"
                maxLength={CODE_LENGTH}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                aria-label={`Dígito ${index + 1} del código`}
                required
                className={`otp-input ${digit ? "filled" : ""}`}
              />
            ))}
          </div>

          <button type="submit" className="btn-success" disabled={verificando}>
            {verificando ? "Verificando..." : "Confirmar código"}
          </button>
        </form>

        <div className="auth-footer-links verify-centered">
          {secondsLeft === 0 ? (
            <p className="link-text-action" onClick={handleResendCode}>
              ¿No recibiste el código? Reenviar código
            </p>
          ) : (
            <span className="resend-timer-text">
              ¿No recibiste el código? Podrás reenviarlo en{" "}
              <strong>{formatTime(secondsLeft)}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}