import { enlaceWhatsApp } from '../utils/formato';

export default function ContactoPage() {
  return (
    <div className="container my-5">
      <h1 className="fw-bold mb-3">Contacto</h1>
      <div className="row g-4 align-items-center">
        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm p-4 bg-white">
            <p className="mb-3">
              ¿Necesitas ayuda para elegir el tour ideal, coordinar traslados o consultar por grupos privados en Iquique? Escríbenos por WhatsApp y te responderemos a la brevedad.
            </p>
            <a
              href={enlaceWhatsApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-success mb-4 align-self-start"
            >
              <i className="bi bi-whatsapp me-2"></i>Escribir por WhatsApp
            </a>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0 small">
              <li>
                <i className="bi bi-geo-alt-fill text-marca me-2"></i>
                <strong>Ciudad:</strong> Iquique, Región de Tarapacá, Chile
              </li>
              <li>
                <i className="bi bi-envelope-fill text-marca me-2"></i>
                <strong>Correo:</strong> contacto@sarwiritours.cl
              </li>
              <li>
                <i className="bi bi-clock-fill text-marca me-2"></i>
                <strong>Horario de atención:</strong> Lunes a domingo, 9:00 a 19:00 hrs
              </li>
            </ul>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <img
            src="/img/iqq.jpg"
            className="imagen-detalle shadow-sm"
            alt="Sarwiri Tours - Iquique"
          />
        </div>
      </div>
    </div>
  );
}
