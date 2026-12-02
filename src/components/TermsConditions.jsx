import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function TermsConditions() {
  const navigate = useNavigate();

  return (
    <div className="legal-page-wrapper">
      <div className="legal-card">
        <div className="legal-header">
          <span className="legal-badge">Documentación · My Chemical Label® · 4C®</span>
          <h1>Términos y condiciones de uso</h1>
          <p className="legal-updated">Última actualización: diciembre de 2026</p>
        </div>

        <section className="legal-section">
          <h2>1. Aceptación y alcance del servicio</h2>
          <p>
            Al acceder o utilizar <strong>My Chemical Label® · 4C®</strong>, usted acepta cumplir con
            estos Términos y condiciones. La plataforma ofrece herramientas digitales para estructurar
            información de etiquetas, previsualizar hojas de impresión y generar documentos PDF.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Responsabilidad técnica y seguridad en laboratorio</h2>
          <p>
            <strong>My Chemical Label®</strong> es una herramienta de apoyo operativo y de diseño;{' '}
            <strong>no sustituye</strong> la supervisión de personal capacitado, los protocolos de
            bioseguridad o seguridad química ni la consulta de las Fichas de Datos de Seguridad
            (FDS / SDS) oficiales o normativas vigentes.
          </p>
          <ul>
            <li>El usuario es responsable de verificar la exactitud de los nombres, concentraciones, fórmulas, fechas y advertencias ingresadas.</li>
            <li>Antes de adherir cualquier etiqueta a un envase, debe validarse la información frente a fuentes técnicas autorizadas del laboratorio.</li>
            <li>Al imprimir hojas de etiquetas, se recomienda verificar que la impresión se realice a <strong>escala 100% (tamaño real)</strong> según el papel seleccionado.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. Uso permitido de la cuenta</h2>
          <p>
            Usted se compromete a hacer un uso responsable de la plataforma, mantener la
            confidencialidad de sus credenciales de acceso y abstenerse de realizar acciones que
            comprometan la seguridad, disponibilidad o integridad del servicio.
          </p>
        </section>

        <section className="legal-section">
          <h2>4. Propiedad intelectual</h2>
          <p>
            El diseño de interfaz, logotipos, marcas denominativas (<strong>My Chemical Label®</strong> y{' '}
            <strong>4C®</strong>), estructura de software y documentación pertenecen a sus respectivos
            autores o titulares. Los registros químicos que usted cree siguen siendo de su
            responsabilidad y uso dentro de la plataforma.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Disponibilidad y modificaciones</h2>
          <p>
            Podemos actualizar, ajustar o mejorar las funcionalidades de la plataforma de manera
            continua. No se garantiza la disponibilidad ininterrumpida ante mantenimientos, fallos
            externos de red o actualizaciones del sistema.
          </p>
        </section>

        <div className="legal-footer-actions">
          <button type="button" className="legal-btn-secondary" onClick={() => navigate(-1)}>
            Volver
          </button>
          <button type="button" className="legal-btn-link" onClick={() => navigate('/privacy')}>
            Ver Aviso de privacidad →
          </button>
        </div>
      </div>
    </div>
  );
}