import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import TourCard from '../components/TourCard';
import { listarToursApi } from '../services/api';
import { fechaHoy } from '../utils/formato';

export default function InicioPage() {
  const [tours, setTours] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [palabra, setPalabra] = useState('');
  const [fecha, setFecha] = useState('');
  const [personas, setPersonas] = useState('');
  const [categoria, setCategoria] = useState('');

  const cargarTours = async (filtros = {}) => {
    setCargando(true);
    try {
      const { tours: lista } = await listarToursApi(filtros);
      setTours(lista);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTours();
  }, []);

  const manejarBuscar = (e) => {
    e.preventDefault();
    cargarTours({ q: palabra, personas, categoria });
  };

  const manejarCategoria = (cat) => {
    const nuevaCat = categoria === cat ? '' : cat;
    setCategoria(nuevaCat);
    cargarTours({ q: palabra, personas, categoria: nuevaCat });
  };

  const limpiarFiltros = () => {
    setPalabra('');
    setFecha('');
    setPersonas('');
    setCategoria('');
    cargarTours({});
  };

  return (
    <>
      {/* Portada principal con skyviewiqq.jpg */}
      <section className="portada" style={{ backgroundImage: "url('/img/skyviewiqq.jpg')" }}>
        <div className="container">
          <span className="badge bg-marca-suave text-marca px-3 py-2 rounded-pill mb-3 fw-semibold">
            Iquique &middot; Región de Tarapacá, Chile
          </span>
          <h1 className="display-5 fw-bold mb-3">Descubre Iquique con Sarwiri Tours</h1>
          <p className="lead mb-4">
            Aventura, historia salitrera, oasis en el desierto y guías certificados en un solo lugar
          </p>
          <div className="d-flex justify-content-center flex-wrap gap-2">
            <a href="#tours" className="btn btn-marca btn-lg px-4">
              Explorar tours
            </a>
            <Link to="/guias" className="btn btn-outline-light btn-lg px-4">
              Conocer guías
            </Link>
          </div>
        </div>
      </section>

      {/* Catálogo y buscador */}
      <section className="container my-5" id="tours">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
          <div>
            <h2 className="fw-bold mb-1">Catálogo de Tours y Experiencias</h2>
            <p className="text-muted mb-0">
              Busca con o sin tildes, filtra por categoría, fecha de viaje y cantidad de personas.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {['', 'Aventura', 'Cultura'].map((cat) => (
              <button
                key={cat || 'Todos'}
                type="button"
                onClick={() => manejarCategoria(cat)}
                className={`btn btn-sm ${
                  categoria === cat ? 'btn-marca' : 'btn-outline-secondary'
                }`}
              >
                {cat || 'Todos'}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={manejarBuscar} className="buscador mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-4">
              <label htmlFor="palabra" className="form-label fw-medium">
                Palabra clave
              </label>
              <input
                type="text"
                id="palabra"
                className="form-control"
                placeholder="Ej: sandboard, dragon, pica, historia..."
                value={palabra}
                onChange={(e) => setPalabra(e.target.value)}
              />
            </div>

            <div className="col-6 col-md-3">
              <label htmlFor="fecha" className="form-label fw-medium">
                Fecha tentativa
              </label>
              <input
                type="date"
                id="fecha"
                className="form-control"
                min={fechaHoy()}
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
              />
            </div>

            <div className="col-6 col-md-2">
              <label htmlFor="personas" className="form-label fw-medium">
                Personas
              </label>
              <input
                type="number"
                id="personas"
                className="form-control"
                min="1"
                placeholder="1"
                value={personas}
                onChange={(e) => setPersonas(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-3 d-flex gap-2">
              <button type="submit" className="btn btn-marca flex-fill">
                <i className="bi bi-search me-1"></i>Buscar
              </button>
              <button type="button" onClick={limpiarFiltros} className="btn btn-outline-secondary">
                Limpiar
              </button>
            </div>
          </div>
        </form>

        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-marca" role="status">
              <span className="visually-hidden">Cargando tours...</span>
            </div>
          </div>
        ) : tours.length === 0 ? (
          <div className="alert alert-warning mt-4">
            <i className="bi bi-info-circle me-2"></i>
            No encontramos tours con esa búsqueda. Prueba con otra palabra o menos personas.
          </div>
        ) : (
          <div className="row g-4">
            {tours.map((tour) => (
              <TourCard
                key={tour.id}
                tour={tour}
                fechaSeleccionada={fecha}
                personasSeleccionadas={personas}
              />
            ))}
          </div>
        )}
      </section>

      {/* Sección rápida de confianza */}
      <section className="bg-white border-top border-bottom py-5">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-12 col-md-4">
              <i className="bi bi-shield-check fs-1 text-marca mb-2 d-block"></i>
              <h3 className="h5 fw-bold">Guías Locales Certificados</h3>
              <p className="text-muted small mb-0">
                Conoce el perfil, especialidades, idiomas y calificaciones reales de cada guía antes de viajar.
              </p>
            </div>
            <div className="col-12 col-md-4">
              <i className="bi bi-calendar2-check fs-1 text-marca mb-2 d-block"></i>
              <h3 className="h5 fw-bold">Cupos en Tiempo Real</h3>
              <p className="text-muted small mb-0">
                Consulta disponibilidad por fecha, elige tu horario y gestiona tus reservas en tu Panel de Usuario.
              </p>
            </div>
            <div className="col-12 col-md-4">
              <i className="bi bi-heart fs-1 text-marca mb-2 d-block"></i>
              <h3 className="h5 fw-bold">Planifica a tu Ritmo</h3>
              <p className="text-muted small mb-0">
                Guarda tus experiencias favoritas, revisa qué debes llevar y resuelve dudas en Preguntas Frecuentes.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
