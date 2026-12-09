import { Link } from 'react-router-dom';
import { DESTINOS_TARAPACA } from '../data/datosRespaldo';
import { assetUrl } from '../utils/formato';

export default function DestinosPage() {
  return (
    <div className="container my-5">
      <div className="mb-4">
        <h1 className="fw-bold mb-2">Destinos de la Región de Tarapacá</h1>
        <p className="text-muted mb-0">
          Descubre los paisajes costeros, dunas urbanas, salitreras patrimoniales y oasis del desierto que puedes visitar con Sarwiri Tours.
        </p>
      </div>

      <div className="row g-4">
        {DESTINOS_TARAPACA.map((destino) => (
          <div key={destino.id} className="col-12 col-md-6 col-lg-4">
            <div className="card h-100 border-0 shadow-sm tour-card bg-white">
              <img
                src={assetUrl(destino.imagen)}
                className="card-img-top"
                alt={destino.nombre}
              />
              <div className="card-body d-flex flex-column">
                <span className="badge bg-marca-suave text-marca align-self-start mb-2">
                  <i className="bi bi-geo-alt me-1"></i>
                  {destino.zona}
                </span>
                <h2 className="h5 card-title fw-bold">{destino.nombre}</h2>
                <p className="card-text small text-muted mb-3">{destino.descripcion}</p>
                <Link to={`/tours/${destino.tourId}`} className="btn btn-outline-marca mt-auto">
                  Ver tour disponible
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
