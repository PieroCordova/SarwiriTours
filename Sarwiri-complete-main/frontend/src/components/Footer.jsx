import { Link } from 'react-router-dom';
import { enlaceWhatsApp } from '../utils/formato';

export default function Footer() {
  return (
    <>
      <section className="banner-whatsapp mt-auto">
        <div className="container">
          <p className="mb-2 fw-semibold">
            <i className="bi bi-whatsapp me-2"></i>¿Tienes dudas sobre horarios, traslados o cupos en Iquique?
          </p>
          <a
            href={enlaceWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn shadow-sm"
          >
            <i className="bi bi-chat-dots-fill me-2"></i>Contactar por WhatsApp
          </a>
        </div>
      </section>

      <footer>
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <p className="mb-0">&copy; 2026 Sarwiri Tours - Iquique, Región de Tarapacá, Chile</p>
          <div className="d-flex gap-3 small">
            <Link to="/guias" className="text-decoration-none text-light">
              Nuestros Guías
            </Link>
            <Link to="/preguntas-frecuentes" className="text-decoration-none text-light">
              Preguntas Frecuentes
            </Link>
            <Link to="/contacto" className="text-decoration-none text-light">
              Contacto
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
