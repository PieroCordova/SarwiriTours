import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Estrellas from '../components/Estrellas';
import SeccionResenas from '../components/SeccionResenas';
import { useAuth } from '../context/AuthContext';
import { useFavoritos } from '../context/FavoritosContext';
import {
  crearResenaTourApi,
  obtenerDisponibilidadApi,
  obtenerTourApi
} from '../services/api';
import { assetUrl, claseBadge, fechaHoy, formatoPrecio } from '../utils/formato';

export default function TourDetallePage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token, usuario } = useAuth();
  const { esFavorito, alternarFavorito } = useFavoritos();

  const [tour, setTour] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [imagenActiva, setImagenActiva] = useState('');

  const [fecha, setFecha] = useState(searchParams.get('fecha') || '');
  const [personas, setPersonas] = useState(Number(searchParams.get('personas')) || 1);
  const [horario, setHorario] = useState('');
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [aviso, setAviso] = useState('');

  const cargarDetalle = async () => {
    setCargando(true);
    try {
      const { tour: data } = await obtenerTourApi(id);
      setTour(data);
      if (data) {
        const galeria = data.galeria?.length ? data.galeria : [data.imagen];
        setImagenActiva(galeria[0]);
        setHorario((prev) => prev || data.horarios?.[0] || '09:30 - 12:30');
      }
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDetalle();
  }, [id]);

  useEffect(() => {
    if (!fecha || !tour) {
      setDisponibilidad(null);
      return;
    }
    let activo = true;
    obtenerDisponibilidadApi(tour.id, fecha).then((res) => {
      if (activo) setDisponibilidad(res);
    });
    return () => {
      activo = false;
    };
  }, [fecha, tour]);

  const manejarEnviarResena = async ({ calificacion, comentario }) => {
    const res = await crearResenaTourApi(
      tour.id,
      { calificacion, comentario },
      token,
      usuario?.nombre
    );
    const nueva = res.resena;
    setTour((prev) => {
      const lista = [nueva, ...(prev.resenas || [])];
      const promedio = Number(
        (lista.reduce((acc, r) => acc + Number(r.calificacion), 0) / lista.length).toFixed(1)
      );
      return {
        ...prev,
        resenas: lista,
        total_resenas: lista.length,
        calificacion_promedio: promedio
      };
    });
  };

  const manejarReservar = () => {
    setAviso('');
    const maxCapacidad = tour.max_personas || tour.maxPersonas || 10;

    if (!fecha) {
      setAviso('Por favor elige una fecha para tu tour.');
      return;
    }
    if (fecha < fechaHoy()) {
      setAviso('La fecha no puede ser anterior a hoy.');
      return;
    }
    if (personas < 1 || personas > maxCapacidad) {
      setAviso(`La cantidad de personas debe ser entre 1 y ${maxCapacidad}.`);
      return;
    }
    if (disponibilidad && personas > disponibilidad.cuposDisponibles) {
      setAviso(`Solo quedan ${disponibilidad.cuposDisponibles} cupos disponibles para esta fecha.`);
      return;
    }

    const params = new URLSearchParams({
      id: String(tour.id),
      fecha,
      personas: String(personas),
      horario: horario || ''
    });
    navigate(`/reservar?${params.toString()}`);
  };

  if (cargando) {
    return (
      <div className="container my-5 text-center py-5">
        <div className="spinner-border text-marca" role="status"></div>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="container my-5">
        <div className="alert alert-warning">
          Tour no encontrado. <Link to="/">Volver al catálogo</Link>
        </div>
      </div>
    );
  }

  const maxCapacidad = tour.max_personas || tour.maxPersonas || 10;
  const galeria = tour.galeria?.length ? tour.galeria : [tour.imagen];
  const horarios = tour.horarios?.length ? tour.horarios : ['09:30 - 12:30'];
  const favorito = esFavorito(tour.id);

  return (
    <div className="container my-4 my-md-5">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <Link to="/" className="text-decoration-none text-marca fw-medium">
          <i className="bi bi-arrow-left me-1"></i>Volver al catálogo
        </Link>
        <button
          type="button"
          onClick={() => alternarFavorito(tour.id)}
          className={`btn btn-sm ${favorito ? 'btn-danger' : 'btn-outline-secondary'}`}
        >
          <i className={`bi ${favorito ? 'bi-heart-fill' : 'bi-heart'} me-1`}></i>
          {favorito ? 'Guardado en favoritos' : 'Agregar a favoritos'}
        </button>
      </div>

      {/* Cabecera principal: Galería + Reserva */}
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <img
            src={assetUrl(imagenActiva || tour.imagen)}
            className="imagen-detalle shadow-sm mb-3"
            alt={tour.nombre}
            onError={(e) => {
              e.currentTarget.src = '/img/iqq.jpg';
            }}
          />
          {galeria.length > 1 && (
            <div className="d-flex flex-wrap gap-2 mb-3">
              {galeria.map((imgRuta, idx) => (
                <img
                  key={`${imgRuta}-${idx}`}
                  src={assetUrl(imgRuta)}
                  alt={`${tour.nombre} foto ${idx + 1}`}
                  className={`galeria-thumb ${imagenActiva === imgRuta ? 'activa' : ''}`}
                  onClick={() => setImagenActiva(imgRuta)}
                />
              ))}
            </div>
          )}

          <div className="card border-0 shadow-sm p-4 mt-3">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
              <span className={`badge ${claseBadge(tour.categoria)}`}>{tour.categoria}</span>
              <Estrellas valor={tour.calificacion_promedio} totalResenas={tour.total_resenas} />
            </div>
            <h1 className="h2 fw-bold mb-3">{tour.nombre}</h1>
            <p className="text-dark mb-4">{tour.descripcion}</p>

            {/* Ficha técnica */}
            <div className="row g-3 bg-light rounded-3 p-3">
              <div className="col-12 col-sm-6">
                <div className="small text-muted">Duración</div>
                <div className="fw-semibold">
                  <i className="bi bi-clock me-1 text-marca"></i>
                  {tour.duracion}
                </div>
              </div>
              <div className="col-12 col-sm-6">
                <div className="small text-muted">Capacidad máxima</div>
                <div className="fw-semibold">
                  <i className="bi bi-people me-1 text-marca"></i>
                  Hasta {maxCapacidad} personas
                </div>
              </div>
              <div className="col-12">
                <div className="small text-muted">Ubicación y punto de encuentro</div>
                <div className="fw-semibold">
                  <i className="bi bi-geo-alt-fill me-1 text-marca"></i>
                  {tour.ubicacion || 'Iquique, Región de Tarapacá'}
                </div>
              </div>
              <div className="col-12">
                <div className="small text-muted">Horarios de salida disponibles</div>
                <div className="d-flex flex-wrap gap-2 mt-1">
                  {horarios.map((h) => (
                    <span key={h} className="badge text-bg-white border text-dark px-3 py-2">
                      <i className="bi bi-alarm me-1 text-marca"></i>
                      {h}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Qué incluye / Qué no incluye / Recomendaciones / Qué llevar */}
          <div className="row g-3 mt-1">
            <div className="col-12 col-md-6">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h3 className="h6 fw-bold text-success mb-2">
                  <i className="bi bi-check-circle-fill me-2"></i>Qué incluye
                </h3>
                <ul className="list-unstyled mb-0 small d-flex flex-column gap-2">
                  {(tour.incluye || []).map((item, i) => (
                    <li key={i}>
                      <i className="bi bi-check2 text-success me-2"></i>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h3 className="h6 fw-bold text-danger mb-2">
                  <i className="bi bi-x-circle-fill me-2"></i>Qué no incluye
                </h3>
                <ul className="list-unstyled mb-0 small d-flex flex-column gap-2">
                  {(tour.no_incluye || []).map((item, i) => (
                    <li key={i}>
                      <i className="bi bi-dash text-danger me-2"></i>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h3 className="h6 fw-bold text-marca mb-2">
                  <i className="bi bi-lightbulb-fill me-2"></i>Recomendaciones
                </h3>
                <ul className="list-unstyled mb-0 small d-flex flex-column gap-2">
                  {(tour.recomendaciones || []).map((item, i) => (
                    <li key={i}>
                      <i className="bi bi-dot text-marca me-1"></i>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="card border-0 shadow-sm p-3 h-100">
                <h3 className="h6 fw-bold text-primary mb-2">
                  <i className="bi bi-backpack-fill me-2"></i>Qué debe llevar el turista
                </h3>
                <ul className="list-unstyled mb-0 small d-flex flex-column gap-2">
                  {(tour.que_llevar || []).map((item, i) => (
                    <li key={i}>
                      <i className="bi bi-bag-check text-primary me-2"></i>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Columna derecha: Módulo de reserva y Guía asociado */}
        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm p-4 mb-4">
            <div className="d-flex justify-content-between align-items-baseline mb-3">
              <div>
                <span className="small text-muted d-block">Precio por persona</span>
                <span className="precio fs-2">{formatoPrecio(tour.precio)}</span>
              </div>
              <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2">
                Cancelación flexible 24h
              </span>
            </div>

            <div className="mb-3">
              <label htmlFor="detalle-fecha" className="form-label fw-medium">
                Fecha del tour
              </label>
              <input
                type="date"
                id="detalle-fecha"
                className="form-control"
                min={fechaHoy()}
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="detalle-horario" className="form-label fw-medium">
                Horario de salida
              </label>
              <select
                id="detalle-horario"
                className="form-select"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
              >
                {horarios.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label htmlFor="detalle-personas" className="form-label fw-medium">
                Cantidad de personas (máx. {maxCapacidad})
              </label>
              <input
                type="number"
                id="detalle-personas"
                className="form-control"
                min="1"
                max={maxCapacidad}
                value={personas}
                onChange={(e) => setPersonas(Number(e.target.value))}
              />
            </div>

            <div className="p-3 rounded-3 bg-light mb-3 small">
              {disponibilidad ? (
                <span
                  className={
                    disponibilidad.cuposDisponibles > 0 ? 'text-success fw-semibold' : 'text-danger fw-semibold'
                  }
                >
                  <i className="bi bi-check-circle-fill me-1"></i>
                  Cupos disponibles para esta fecha: {disponibilidad.cuposDisponibles} de{' '}
                  {disponibilidad.maxPersonas} personas.
                </span>
              ) : (
                <span className="text-muted">
                  <i className="bi bi-info-circle me-1"></i>
                  Elige una fecha para verificar cupos disponibles en tiempo real.
                </span>
              )}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3 pt-2 border-top">
              <span className="fw-medium">Total estimado ({personas || 1} pers.)</span>
              <span className="fw-bold fs-5 text-marca">
                {formatoPrecio((tour.precio || 0) * (personas || 1))}
              </span>
            </div>

            {aviso && <div className="alert alert-danger py-2 small">{aviso}</div>}

            <button type="button" onClick={manejarReservar} className="btn btn-marca btn-lg w-100">
              Reservar este tour
            </button>
          </div>

          {/* Tarjeta del Guía Turístico Asociado */}
          {tour.guia && (
            <div className="card border-0 shadow-sm p-4">
              <h3 className="h6 text-uppercase text-muted fw-bold mb-3">Guía turístico a cargo</h3>
              <div className="d-flex align-items-center gap-3 mb-3">
                <img
                  src={assetUrl(tour.guia.foto)}
                  alt={tour.guia.nombre}
                  className="guia-avatar"
                />
                <div>
                  <h4 className="h5 fw-bold mb-1">{tour.guia.nombre}</h4>
                  <p className="small text-muted mb-1">{tour.guia.titulo}</p>
                  <Estrellas
                    valor={tour.guia.calificacion_promedio}
                    totalResenas={tour.guia.total_resenas}
                  />
                </div>
              </div>
              <p className="small text-dark mb-3">{tour.guia.descripcion}</p>
              <div className="d-flex flex-wrap gap-1 mb-3">
                {(tour.guia.idiomas || []).map((idioma) => (
                  <span key={idioma} className="badge text-bg-light border">
                    <i className="bi bi-translate me-1"></i>
                    {idioma}
                  </span>
                ))}
              </div>
              <Link to={`/guias/${tour.guia.id}`} className="btn btn-outline-marca w-100 btn-sm">
                Ver perfil completo del guía
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Sistema de calificaciones y reseñas */}
      <SeccionResenas
        titulo="Calificaciones y Reseñas del Tour"
        resenas={tour.resenas || []}
        promedio={tour.calificacion_promedio}
        total={tour.total_resenas}
        onEnviarResena={manejarEnviarResena}
      />
    </div>
  );
}
