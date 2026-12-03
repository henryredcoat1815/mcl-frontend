import React, { useState } from "react";
import { toast } from "react-toastify";
import { apiPublic } from "../utils/ApiManager";
import { mensajeDeErrorApi } from "../utils/mensajeDeErrorApi";

export default function Contact() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [asunto, setAsunto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      nombre: nombre.trim(),
      correo: correo.trim(),
      asunto: asunto.trim(),
      mensaje: mensaje.trim(),
    };

    setEnviando(true);
    try {
      await apiPublic.post("contacto/", payload);
      toast.success("¡Tu mensaje fue enviado! Te responderemos pronto.", {
        position: "top-right",
        autoClose: 2000,
      });
      setNombre("");
      setCorreo("");
      setAsunto("");
      setMensaje("");
    } catch (error) {
      toast.error(mensajeDeErrorApi(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="contact-wrapper">
      <div className="contact-header">
        <h2>Contacto</h2>
        <p className="auth-desc">
          Envíanos un correo con tus dudas, comentarios o soporte sobre My Chemical Label®.
        </p>
      </div>

      <div className="contact-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="contact-name">Nombre completo</label>
            <input
              id="contact-name"
              type="text"
              placeholder="Ingresa tu nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact-email">Correo electrónico</label>
            <input
              id="contact-email"
              type="email"
              placeholder="nombre@ejemplo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact-subject">Asunto</label>
            <input
              id="contact-subject"
              type="text"
              placeholder="Ej. Consulta sobre etiquetas o impresión"
              value={asunto}
              onChange={(e) => setAsunto(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact-message">Mensaje</label>
            <textarea
              id="contact-message"
              rows="4"
              placeholder="Escribe aquí tu mensaje..."
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className="contact-textarea"
              required
            />
          </div>

          <button type="submit" className="btn-success" disabled={enviando}>
            {enviando ? "Enviando..." : "Enviar correo"}
          </button>
        </form>
      </div>
    </div>
  );
}
