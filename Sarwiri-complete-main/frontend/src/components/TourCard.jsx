import { Link } from 'react-router-dom';
import { useFavoritos } from '../context/FavoritosContext';
import { assetUrl, claseBadge, formatoPrecio } from '../utils/formato';
import Estrellas from './Estrellas';

export default function TourCard({ tour, fechaSeleccionada = '', personasSeleccionadas = '' }) {
  const { esFavorito, alternarFavorito } = useFavoritos();
  const favorito = esFavorito(tour.id);
  const maxP = tour.max_personas || tour.maxPersonas || 10;

  const params = new URLSearchParams();
  if (fechaSeleccionada) params.set('fecha', fechaSeleccionada);
  if (personasSeleccionadas) params.set('personas', personasSeleccionadas);
  const qs = params.toString();
  const rutaDetalle = `/tours/${tour.id}${qs ? `?${qs}` : ''}`;

  return (
    <div className="col-12 col-md-6 col-lg-4">
      <div className="card h-100 shadow-sm tour-card bg-white">
        <div className="card-img-wrapper">
          <Link to={rutaDetalle}>
            <img
              src={assetUrl(tour.imagen)}
              className="card-img-top"
              alt={tour.nombre}
              onError={(e) => {
                e.currentTarget.src = '/img/iqq.jpg';
              }}
            />
          </Link>
          <button
            type="button"
            className="btn-favorito-card"
            aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            title={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            onClick={() => alternarFavorito(tour.id)}
          >
            <i className={`bi ${favorito ? 'bi-heart-fill text-danger' : 'bi-heart text-secondary'} fs-5`}></i>
          </button>
        </div>

        <div className="card-body d-flex flex-column">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className={`badge ${claseBadge(tour.categoria)}`}>{tour.categoria}</span>
            <Estrellas valor={tour.calificacion_promedio} totalResenas={tour.total_resenas} />
          </div>

          <h5 className="card-title fw-semibold mb-2">{tour.nombre}</h5>

          <p className="small text-muted mb-2">
            <i className="bi bi-clock me-1"></i>
            {tour.duracion} &middot; <i className="bi bi-people ms-1 me-1"></i>Máx. {maxP} pers.
          </p>

          {tour.ubicacion && (
            <p className="small text-muted mb-2 text-truncate" title={tour.ubicacion}>
              <i className="bi bi-geo-alt me-1 text-marca"></i>
              {tour.ubicacion}
            </p>
          )}

          <p className="precio fs-5 mb-3 mt-auto">
            {formatoPrecio(tour.precio)} <span className="fw-normal small text-muted">/ persona</span>
          </p>

          <Link to={rutaDetalle} className="btn btn-marca w-100">
            Ver detalle y reservar
          </Link>
        </div>
      </div>
    </div>
  );
}
