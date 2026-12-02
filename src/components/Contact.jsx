import React, { useState } from "react";
import { toast } from "react-toastify";

export default function Contact() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [asunto, setAsunto] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      nombre: nombre.trim(),
      correo: correo.trim(),
      asunto: asunto.trim(),
      mensaje: mensaje.trim(),
    };

    //Pendiente a realizar la conexión
    console.log("Datos de contacto listos para backend:", payload);
    toast.success("Mensaje registrado. Pronto conectaremos el envío por correo.");
    setNombre("");
    setCorreo("");
    setAsunto("");
    setMensaje("");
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

          <button type="submit" className="btn-success">
            Enviar correo
          </button>
        </form>
      </div>
    </div>
  );
}