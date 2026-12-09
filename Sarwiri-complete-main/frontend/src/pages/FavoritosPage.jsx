import { Link } from 'react-router-dom';
import TourCard from '../components/TourCard';
import { useFavoritos } from '../context/FavoritosContext';

export default function FavoritosPage() {
  const { favoritosTours, cargandoFavoritos } = useFavoritos();

  return (
    <div className="container my-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1">
            <i className="bi bi-heart-fill text-danger me-2"></i>Mis Tours Favoritos
          </h1>
          <p className="text-muted mb-0">
            Guarda, consulta y administra los tours que te gustaría realizar en Iquique.
          </p>
        </div>
        <Link to="/" className="btn btn-outline-marca">
          Explorar más tours
        </Link>
      </div>

      {cargandoFavoritos ? (
        <div className="text-center py-5">
          <div className="spinner-border text-marca" role="status"></div>
        </div>
      ) : favoritosTours.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center bg-white">
          <i className="bi bi-heart fs-1 text-muted mb-3"></i>
          <h2 className="h5 fw-bold mb-2">Aún no tienes tours favoritos guardados</h2>
          <p className="text-muted mb-3">
            Haz clic en el corazón de cualquier tour del catálogo para guardarlo en tu lista.
          </p>
          <div>
            <Link to="/" className="btn btn-marca">
              Ver catálogo de tours
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {favoritosTours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      )}
    </div>
  );
}
