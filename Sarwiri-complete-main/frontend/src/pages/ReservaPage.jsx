import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { crearReservaApi, obtenerTourApi } from '../services/api';
import { fechaHoy, formatearFechaLegible, formatoPrecio } from '../utils/formato';

export default function ReservaPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { usuario, token, estaAutenticado, iniciarSesion } = useAuth();

  const tourId = Number(searchParams.get('id')) || 1;
  const fecha = searchParams.get('fecha') || fechaHoy();
  const personas = Number(searchParams.get('personas')) || 1;
  const horarioParam = searchParams.get('horario') || '';

  const [tour, setTour] = useState(null);
  const [cargandoTour, setCargandoTour] = useState(true);
  const [nombre, setNombre] = useState(usuario?.nombre || '');
  const [correo, setCorreo] = useState(usuario?.correo || '');
  const [telefono, setTelefono] = useState('');
  const [horario, setHorario] = useState(horarioParam);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (usuario) {
      setNombre((prev) => prev || usuario.nombre || '');
      setCorreo((prev) => prev || usuario.correo || '');
    }
  }, [usuario]);

  useEffect(() => {
    setCargandoTour(true);
    obtenerTourApi(tourId)
      .then(({ tour: data }) => {
        setTour(data);
        if (data && !horarioParam) {
          setHorario(data.horarios?.[0] || '09:30 - 12:30');
        }
      })
      .finally(() => setCargandoTour(false));
  }, [tourId]);

  const manejarConfirmar = async (e) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim() || !correo.trim() || telefono.trim().length < 8) {
      setError('Completa tu nombre, un correo válido y un teléfono de al menos 8 dígitos.');
      return;
    }

    setEnviando(true);
    try {
      let tokenActivo = token;
      let usuarioActivo = usuario;

      // Si no ha iniciado sesión, inicia sesión automática con la cuenta visitante para mantener flujo directo
      if (!estaAutenticado) {
        usuarioActivo = await iniciarSesion('visitante@correo.cl', 'clave123');
        tokenActivo = localStorage.getItem('sarwiri_token') || 'modo-local-demo';
      }

      const resultado = await crearReservaApi(
        {
          tourId: tour.id,
          fecha,
          horario: horario || tour.horarios?.[0] || 'Por coordinar',
          personas,
          nombre: nombre.trim(),
          correo: correo.trim(),
          telefono: telefono.trim()
        },
        tokenActivo,
        usuarioActivo
      );

      sessionStorage.setItem(
        'sarwiri_confirmacion',
        JSON.stringify({
          ...resultado,
          nombre: nombre.trim(),
          correo: correo.trim(),
          telefono: telefono.trim()
        })
      );
      navigate('/confirmacion');
    } catch (err) {
      setError(err.message || 'No se pudo procesar tu reserva.');
    } finally {
      setEnviando(false);
    }
  };

  if (cargandoTour) {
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

  const totalEstimado = Number(tour.precio) * personas;
  const horarios = tour.horarios?.length ? tour.horarios : ['09:30 - 12:30'];

  return (
    <div className="container my-5" style={{ maxWidth: '640px' }}>
      <Link to={`/tours/${tour.id}`} className="text-decoration-none text-marca fw-medium d-inline-block mb-3">
        <i className="bi bi-arrow-left me-1"></i>Volver al detalle del tour
      </Link>

      <div className="card border-0 shadow-sm p-4 bg-white">
        <h1 className="h3 fw-bold mb-3">Completar Reserva</h1>

        <div className="alert alert-light border mb-4">
          <div className="fw-bold text-marca fs-5 mb-1">{tour.nombre}</div>
          <div className="small text-muted d-flex flex-wrap gap-3">
            <span>
              <i className="bi bi-calendar3 me-1"></i>Fecha: <strong>{formatearFechaLegible(fecha)}</strong>
            </span>
            <span>
              <i className="bi bi-clock me-1"></i>Duración: <strong>{tour.duracion}</strong>
            </span>
            <span>
              <i className="bi bi-people me-1"></i>Personas: <strong>{personas}</strong>
            </span>
          </div>
          <div className="mt-2 pt-2 border-top d-flex justify-content-between align-items-center">
            <span className="small">Total estimado a pagar:</span>
            <strong className="fs-5 text-marca">{formatoPrecio(totalEstimado)}</strong>
          </div>
        </div>

        {!estaAutenticado && (
          <div className="alert alert-info py-2 small mb-3">
            <i className="bi bi-info-circle me-1"></i>
            ¿Tienes cuenta? <Link to="/ingresar">Inicia sesión aquí</Link> para asociar la reserva a tu perfil, o continúa directamente como visitante.
          </div>
        )}

        <form onSubmit={manejarConfirmar}>
          <div className="mb-3">
            <label htmlFor="res-horario" className="form-label fw-medium">
              Horario de salida
            </label>
            <select
              id="res-horario"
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
            <label htmlFor="res-nombre" className="form-label fw-medium">
              Nombre completo
            </label>
            <input
              type="text"
              id="res-nombre"
              className="form-control"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="res-correo" className="form-label fw-medium">
              Correo electrónico
            </label>
            <input
              type="email"
              id="res-correo"
              className="form-control"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="res-telefono" className="form-label fw-medium">
              Teléfono / WhatsApp de contacto
            </label>
            <input
              type="tel"
              id="res-telefono"
              className="form-control"
              placeholder="+56 9 1234 5678"
              minLength={8}
              required
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <button type="submit" className="btn btn-marca btn-lg w-100" disabled={enviando}>
            {enviando ? 'Confirmando reserva...' : 'Confirmar reserva'}
          </button>
        </form>
      </div>
    </div>
  );
}
