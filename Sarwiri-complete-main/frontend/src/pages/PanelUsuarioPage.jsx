import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavoritos } from '../context/FavoritosContext';
import { cancelarReservaApi, obtenerMisReservasApi } from '../services/api';
import { assetUrl, fechaHoy, formatearFechaLegible, formatoPrecio } from '../utils/formato';

function badgeEstado(estado) {
  if (estado === 'confirmada') return 'bg-success';
  if (estado === 'cancelada') return 'bg-danger';
  return 'bg-warning text-dark';
}

export default function PanelUsuarioPage() {
  const { usuario, token, estaAutenticado, cerrarSesion } = useAuth();
  const { favoritoIds } = useFavoritos();

  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroVista, setFiltroVista] = useState('todas');
  const [mensaje, setMensaje] = useState('');

  const cargarReservas = async () => {
    if (!estaAutenticado) {
      setCargando(false);
      return;
    }
    setCargando(true);
    try {
      const { reservas: lista } = await obtenerMisReservasApi(token, usuario?.correo);
      setReservas(lista);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarReservas();
  }, [estaAutenticado, token]);

  const manejarCancelar = async (id) => {
    setMensaje('');
    try {
      await cancelarReservaApi(id, token);
      setReservas((prev) =>
        prev.map((r) => (Number(r.id) === Number(id) ? { ...r, estado: 'cancelada' } : r))
      );
      setMensaje(`La reserva #${id} fue cancelada correctamente.`);
    } catch (err) {
      setMensaje(err.message || 'No se pudo cancelar la reserva.');
    }
  };

  if (!estaAutenticado) {
    return (
      <div className="container my-5" style={{ maxWidth: '640px' }}>
        <div className="card border-0 shadow-sm p-5 text-center bg-white">
          <i className="bi bi-person-lock fs-1 text-marca mb-3"></i>
          <h1 className="h4 fw-bold mb-2">Panel de Usuario</h1>
          <p className="text-muted mb-4">
            Inicia sesión o regístrate para consultar tus reservas activas, fechas, horarios, estados e historial de viajes.
          </p>
          <div>
            <Link to="/ingresar" className="btn btn-marca px-4">
              Iniciar sesión / Registrarse
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hoy = fechaHoy();
  const reservasActivas = reservas.filter(
    (r) => r.estado !== 'cancelada' && String(r.fecha).slice(0, 10) >= hoy
  );
  const historial = reservas.filter(
    (r) => r.estado === 'cancelada' || String(r.fecha).slice(0, 10) < hoy
  );

  const listaVisible =
    filtroVista === 'activas' ? reservasActivas : filtroVista === 'historial' ? historial : reservas;

  return (
    <div className="container my-5">
      {/* Cabecera de perfil */}
      <div className="card border-0 shadow-sm p-4 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle bg-marca-suave text-marca d-flex align-items-center justify-content-center fw-bold fs-3"
              style={{ width: 64, height: 64 }}
            >
              {usuario?.nombre?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="h4 fw-bold mb-1">Hola, {usuario?.nombre}</h1>
              <p className="small text-muted mb-0">
                <i className="bi bi-envelope me-1"></i>
                {usuario?.correo} &middot;{' '}
                <span className="badge text-bg-light border text-capitalize">{usuario?.rol}</span>
              </p>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {usuario?.rol === 'admin' && (
              <Link to="/admin" className="btn btn-marca btn-sm">
                <i className="bi bi-shield-lock-fill me-1"></i>
                Panel Admin
              </Link>
            )}
            <Link to="/favoritos" className="btn btn-outline-secondary btn-sm">
              <i className="bi bi-heart-fill text-danger me-1"></i>
              Mis Favoritos ({favoritoIds.length})
            </Link>
            <button type="button" onClick={cerrarSesion} className="btn btn-light border btn-sm">
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>

      {/* Resumen de contadores */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm p-3 bg-white">
            <span className="small text-muted">Total de reservas</span>
            <span className="fs-3 fw-bold text-dark">{reservas.length}</span>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm p-3 bg-white">
            <span className="small text-muted">Próximas / Activas</span>
            <span className="fs-3 fw-bold text-success">{reservasActivas.length}</span>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm p-3 bg-white">
            <span className="small text-muted">Historial / Pasadas / Canceladas</span>
            <span className="fs-3 fw-bold text-secondary">{historial.length}</span>
          </div>
        </div>
      </div>

      {/* Filtros de vista */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h5 fw-bold mb-0">Mis Reservas e Historial</h2>
        <div className="btn-group btn-group-sm" role="group">
          <button
            type="button"
            className={`btn ${filtroVista === 'todas' ? 'btn-marca' : 'btn-outline-secondary'}`}
            onClick={() => setFiltroVista('todas')}
          >
            Todas ({reservas.length})
          </button>
          <button
            type="button"
            className={`btn ${filtroVista === 'activas' ? 'btn-marca' : 'btn-outline-secondary'}`}
            onClick={() => setFiltroVista('activas')}
          >
            Próximas ({reservasActivas.length})
          </button>
          <button
            type="button"
            className={`btn ${filtroVista === 'historial' ? 'btn-marca' : 'btn-outline-secondary'}`}
            onClick={() => setFiltroVista('historial')}
          >
            Historial ({historial.length})
          </button>
        </div>
      </div>

      {mensaje && <div className="alert alert-info py-2 small">{mensaje}</div>}

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-marca" role="status"></div>
        </div>
      ) : listaVisible.length === 0 ? (
        <div className="card border-0 shadow-sm p-5 text-center bg-white">
          <i className="bi bi-calendar-x fs-1 text-muted mb-3"></i>
          <h3 className="h5 fw-bold mb-2">No tienes reservas en esta sección</h3>
          <p className="text-muted mb-3">Explora nuestros tours en Iquique y programa tu próxima experiencia.</p>
          <div>
            <Link to="/" className="btn btn-marca">
              Ver catálogo de tours
            </Link>
          </div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {listaVisible.map((r) => (
            <div key={r.id} className="card border-0 shadow-sm p-3 bg-white">
              <div className="row g-3 align-items-center">
                <div className="col-12 col-md-2">
                  <img
                    src={assetUrl(r.imagen_tour)}
                    alt={r.tour}
                    className="w-100 rounded-3 object-fit-cover"
                    style={{ height: 95 }}
                    onError={(e) => {
                      e.currentTarget.src = '/img/iqq.jpg';
                    }}
                  />
                </div>
                <div className="col-12 col-md-7">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <span className="badge text-bg-light border">Reserva #{r.id}</span>
                    <span className={`badge text-capitalize ${badgeEstado(r.estado)}`}>{r.estado}</span>
                  </div>
                  <h3 className="h5 fw-bold mb-1">{r.tour}</h3>
                  <div className="small text-muted d-flex flex-wrap gap-3">
                    <span>
                      <i className="bi bi-calendar3 me-1 text-marca"></i>
                      Fecha: <strong>{formatearFechaLegible(r.fecha)}</strong>
                    </span>
                    <span>
                      <i className="bi bi-alarm me-1 text-marca"></i>
                      Horario: <strong>{r.horario || 'Por coordinar'}</strong>
                    </span>
                    <span>
                      <i className="bi bi-people me-1 text-marca"></i>
                      Personas: <strong>{r.personas}</strong>
                    </span>
                  </div>
                  {r.ubicacion && (
                    <div className="small text-muted mt-1">
                      <i className="bi bi-geo-alt me-1"></i>
                      {r.ubicacion}
                    </div>
                  )}
                </div>
                <div className="col-12 col-md-3 text-md-end">
                  <div className="small text-muted">Total</div>
                  <div className="fs-5 fw-bold text-marca mb-2">{formatoPrecio(r.total)}</div>
                  <div className="d-flex flex-wrap justify-content-md-end gap-2">
                    <Link to={`/tours/${r.tour_id}`} className="btn btn-sm btn-outline-marca">
                      Ver tour / Reseñar
                    </Link>
                    {r.estado !== 'cancelada' && String(r.fecha).slice(0, 10) >= hoy && (
                      <button
                        type="button"
                        onClick={() => manejarCancelar(r.id)}
                        className="btn btn-sm btn-outline-danger"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
