import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Estrellas from '../components/Estrellas';
import { listarGuiasApi } from '../services/api';
import { assetUrl } from '../utils/formato';

export default function GuiasPage() {
  const [guias, setGuias] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    listarGuiasApi()
      .then(({ guias: data }) => setGuias(data))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="container my-5">
      <div className="mb-4">
        <h1 className="fw-bold mb-2">Nuestros Guías Turísticos</h1>
        <p className="text-muted mb-0">
          Conoce al equipo certificado de Sarwiri Tours: especialistas en aventura, historia pampina y cultura local de Tarapacá.
        </p>
      </div>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-marca" role="status"></div>
        </div>
      ) : (
        <div className="row g-4">
          {guias.map((g) => (
            <div key={g.id} className="col-12 col-md-6 col-lg-4">
              <div className="card h-100 border-0 shadow-sm p-4 tour-card bg-white">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <img src={assetUrl(g.foto)} alt={g.nombre} className="guia-avatar" />
                  <div>
                    <h2 className="h5 fw-bold mb-1">{g.nombre}</h2>
                    <p className="small text-marca fw-medium mb-1">{g.titulo}</p>
                    <Estrellas valor={g.calificacion_promedio} totalResenas={g.total_resenas} />
                  </div>
                </div>

                <p className="small text-dark mb-3">{g.descripcion}</p>

                <div className="mb-2 small">
                  <strong>
                    <i className="bi bi-award me-1 text-marca"></i>Experiencia:
                  </strong>{' '}
                  {g.experiencia_anos} años
                </div>

                <div className="mb-2">
                  <div className="small fw-semibold mb-1">Especialidades:</div>
                  <div className="d-flex flex-wrap gap-1">
                    {(g.especialidades || []).map((esp) => (
                      <span key={esp} className="badge bg-marca-suave text-marca border">
                        {esp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="small fw-semibold mb-1">Idiomas:</div>
                  <div className="d-flex flex-wrap gap-1">
                    {(g.idiomas || []).map((idi) => (
                      <span key={idi} className="badge text-bg-light border">
                        <i className="bi bi-translate me-1"></i>
                        {idi}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-auto pt-2 border-top">
                  <div className="small text-muted mb-2">
                    Tours asociados: <strong>{(g.tours || []).length}</strong>
                  </div>
                  <Link to={`/guias/${g.id}`} className="btn btn-marca w-100">
                    Ver perfil, tours y reseñas
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
