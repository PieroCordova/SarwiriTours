import { useState } from 'react';
import { PREGUNTAS_FRECUENTES } from '../data/datosRespaldo';
import { enlaceWhatsApp, normalizarTexto } from '../utils/formato';

const CATEGORIAS = ['Todas', 'Reservas', 'Cancelaciones', 'Pagos', 'Horarios', 'Condiciones'];

export default function PreguntasFrecuentesPage() {
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [abiertaId, setAbiertaId] = useState(PREGUNTAS_FRECUENTES[0]?.id || 1);

  const faqsFiltradas = PREGUNTAS_FRECUENTES.filter((faq) => {
    const coincideCat = categoriaActiva === 'Todas' || faq.categoria === categoriaActiva;
    const q = normalizarTexto(busqueda.trim());
    const coincideTexto =
      !q ||
      normalizarTexto(faq.pregunta).includes(q) ||
      normalizarTexto(faq.respuesta).includes(q);
    return coincideCat && coincideTexto;
  });

  return (
    <div className="container my-5" style={{ maxWidth: '900px' }}>
      <div className="text-center mb-4">
        <h1 className="fw-bold mb-2">Preguntas Frecuentes</h1>
        <p className="text-muted">
          Todo lo que necesitas saber sobre reservas, cancelaciones, pagos, horarios y condiciones de nuestros tours en Iquique.
        </p>
      </div>

      {/* Buscador y categorías */}
      <div className="card border-0 shadow-sm p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Buscar duda (ej: pago, clima, cancelar)..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-md-7 d-flex flex-wrap gap-2">
            {CATEGORIAS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaActiva(cat)}
                className={`btn btn-sm ${categoriaActiva === cat ? 'btn-marca' : 'btn-outline-secondary'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Acordeón */}
      {faqsFiltradas.length === 0 ? (
        <div className="alert alert-warning">
          No encontramos preguntas relacionadas con "{busqueda}". Escríbenos directamente por WhatsApp.
        </div>
      ) : (
        <div className="accordion shadow-sm" id="faqAccordion">
          {faqsFiltradas.map((faq) => {
            const abierta = abiertaId === faq.id;
            return (
              <div className="accordion-item border-0 border-bottom" key={faq.id}>
                <h2 className="accordion-header">
                  <button
                    className={`accordion-button fw-semibold ${abierta ? '' : 'collapsed'}`}
                    type="button"
                    aria-expanded={abierta}
                    onClick={() => setAbiertaId(abierta ? null : faq.id)}
                  >
                    <span className="badge bg-marca-suave text-marca border me-3">{faq.categoria}</span>
                    {faq.pregunta}
                  </button>
                </h2>
                <div className={`accordion-collapse collapse ${abierta ? 'show' : ''}`}>
                  <div className="accordion-body text-dark">{faq.respuesta}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card border-0 bg-marca-suave p-4 mt-4 text-center">
        <h2 className="h5 fw-bold mb-2">¿Aún tienes consultas sobre tu viaje?</h2>
        <p className="small text-muted mb-3">
          Nuestro equipo local en Iquique te responde en minutos por WhatsApp.
        </p>
        <div>
          <a
            href={enlaceWhatsApp('Hola, tengo una consulta sobre las condiciones de los tours de Sarwiri Tours.')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-marca"
          >
            <i className="bi bi-whatsapp me-2"></i>Consultar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
