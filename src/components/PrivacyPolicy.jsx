import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="legal-page-wrapper">
      <div className="legal-card">
        <div className="legal-header">
          <span className="legal-badge">Documentación · My Chemical Label® · 4C®</span>
          <h1>Aviso de privacidad</h1>
          <p className="legal-updated">Última actualización: diciembre de 2026</p>
        </div>

        <section className="legal-section">
          <h2>1. Responsable del tratamiento de datos</h2>
          <p>
            <strong>My Chemical Label® · 4C®</strong> es responsable del tratamiento de los datos
            personales y registros que usted proporcione a través de esta plataforma web destinada al
            diseño, organización e impresión de etiquetas para sustancias y soluciones de laboratorio.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Datos que recabamos</h2>
          <p>Para el funcionamiento de la aplicación podemos recabar y procesar:</p>
          <ul>
            <li>Datos de cuenta: nombre completo, correo electrónico y credenciales de acceso (almacenadas de forma protegida).</li>
            <li>Registros de etiquetas: información de reactivos, soluciones, identificadores de muestra, fechas y configuraciones de impresión.</li>
            <li>Datos de contacto: nombre, correo, asunto y mensaje enviados mediante el formulario de contacto.</li>
            <li>Datos técnicos de sesión: información mínima necesaria para mantener la autenticación y el estado de la interfaz.</li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>3. Finalidad del tratamiento</h2>
          <p>Utilizamos la información recabada exclusivamente para:</p>
          <ul>
            <li>Crear, autenticar y administrar su cuenta de usuario.</li>
            <li>Guardar, editar, consultar y exportar en PDF sus etiquetas y configuraciones de hoja.</li>
            <li>Atender consultas, reportes técnicos o solicitudes enviadas a través de contacto.</li>
            <li>Mantener la seguridad, estabilidad y correcto funcionamiento del sistema.</li>
          </ul>
          <p>No vendemos ni cedemos sus datos personales a terceros con fines comerciales o publicitarios.</p>
        </section>

        <section className="legal-section">
          <h2>4. Seguridad, conservación y derechos ARCO</h2>
          <p>
            Aplicamos medidas técnicas razonables para proteger la integridad y confidencialidad de la
            información almacenada. Sus datos se conservan mientras su cuenta permanezca activa o sea
            necesario para prestar el servicio.
          </p>
          <p>
            Usted tiene derecho a <strong>acceder</strong>, <strong>rectificar</strong> o{' '}
            <strong>cancelar</strong> sus datos personales, así como a <strong>oponerse</strong> a su
            tratamiento (derechos ARCO), o a solicitar la eliminación de su cuenta y registros a través
            de nuestra sección de contacto.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Cambios al aviso de privacidad</h2>
          <p>
            Este aviso puede actualizarse conforme evolucionen las funciones de la plataforma o los
            requerimientos normativos aplicables. Cualquier modificación relevante se reflejará en
            esta misma vista con su fecha de actualización.
          </p>
        </section>

        <div className="legal-footer-actions">
          <button type="button" className="legal-btn-secondary" onClick={() => navigate(-1)}>
            Volver
          </button>
          <button type="button" className="legal-btn-link" onClick={() => navigate('/terms')}>
            Ver Términos y condiciones →
          </button>
        </div>
      </div>
    </div>
  );
}