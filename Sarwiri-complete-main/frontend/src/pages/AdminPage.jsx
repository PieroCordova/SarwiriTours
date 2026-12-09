import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Estrellas from '../components/Estrellas';
import { useAuth } from '../context/AuthContext';
import {
  actualizarEstadoReservaApi,
  actualizarGuiaApi,
  actualizarRolUsuarioApi,
  actualizarTourApi,
  crearGuiaApi,
  crearTourApi,
  eliminarGuiaApi,
  eliminarResenaApi,
  eliminarTourApi,
  listarGuiasApi,
  listarTodasResenasAdminApi,
  listarTodasReservasApi,
  listarToursApi,
  listarUsuariosAdminApi
} from '../services/api';
import {
  assetUrl,
  claseBadge,
  fechaHoy,
  formatearFechaLegible,
  formatoPrecio
} from '../utils/formato';

const FORM_TOUR_INICIAL = {
  nombre: '',
  categoria: 'Aventura',
  duracion: '',
  precio: '',
  max_personas: '',
  guia_id: '',
  imagen: 'img/cerrodragoniqq.jpg',
  ubicacion: 'Iquique, Región de Tarapacá',
  horarios: '09:30 - 12:30, 16:00 - 19:00',
  incluye: '',
  no_incluye: '',
  recomendaciones: '',
  que_llevar: '',
  descripcion: ''
};

const FORM_GUIA_INICIAL = {
  nombre: '',
  titulo: '',
  foto: 'img/iqq.jpg',
  experiencia_anos: '3',
  especialidades: 'Turismo Local, Ecoturismo',
  idiomas: 'Español, Inglés',
  descripcion: ''
};

function dividirListaTexto(texto) {
  return String(texto || '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function badgeEstado(estado) {
  if (estado === 'confirmada') return 'bg-success';
  if (estado === 'cancelada') return 'bg-danger';
  return 'bg-warning text-dark';
}

export default function AdminPage() {
  const { usuario, token } = useAuth();

  const [pestana, setPestana] = useState('resumen');
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState({ tipo: '', texto: '' });

  const [reservas, setReservas] = useState([]);
  const [tours, setTours] = useState([]);
  const [guias, setGuias] = useState([]);
  const [resenas, setResenas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  // Filtros de reservas
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroTourId, setFiltroTourId] = useState('todos');
  const [busquedaReserva, setBusquedaReserva] = useState('');

  // Modal/Formulario de Tour
  const [mostrarFormTour, setMostrarFormTour] = useState(false);
  const [tourEditandoId, setTourEditandoId] = useState(null);
  const [formTour, setFormTour] = useState(FORM_TOUR_INICIAL);
  const [guardandoTour, setGuardandoTour] = useState(false);

  // Modal/Formulario de Guía
  const [mostrarFormGuia, setMostrarFormGuia] = useState(false);
  const [guiaEditandoId, setGuiaEditandoId] = useState(null);
  const [formGuia, setFormGuia] = useState(FORM_GUIA_INICIAL);
  const [guardandoGuia, setGuardandoGuia] = useState(false);

  const mostrarMensaje = (tipo, texto) => {
    setAlerta({ tipo, texto });
  };

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [resReservas, resTours, resGuias, resResenas, resUsuarios] = await Promise.all([
        listarTodasReservasApi(token),
        listarToursApi(),
        listarGuiasApi(),
        listarTodasResenasAdminApi(token),
        listarUsuariosAdminApi(token)
      ]);
      setReservas(Array.isArray(resReservas) ? resReservas : []);
      setTours(resTours?.tours || []);
      setGuias(resGuias?.guias || []);
      setResenas(Array.isArray(resResenas) ? resResenas : []);
      setUsuarios(Array.isArray(resUsuarios) ? resUsuarios : []);
    } catch (err) {
      mostrarMensaje(
        'danger',
        err.message || 'No se pudieron cargar los datos administrativos. Verifica la conexión con el backend.'
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, [token]);

  // ---------- Métricas ----------
  const hoy = fechaHoy();
  const reservasPendientes = reservas.filter((r) => r.estado === 'pendiente');
  const reservasConfirmadas = reservas.filter((r) => r.estado === 'confirmada');
  const reservasCanceladas = reservas.filter((r) => r.estado === 'cancelada');
  const reservasActivasProximas = reservas.filter(
    (r) => r.estado !== 'cancelada' && String(r.fecha).slice(0, 10) >= hoy
  );
  const ingresosTotales = reservasConfirmadas.reduce((acc, r) => acc + Number(r.total || 0), 0);

  // ---------- Gestión de Reservas ----------
  const reservasFiltradas = reservas.filter((r) => {
    if (filtroEstado !== 'todos' && r.estado !== filtroEstado) return false;
    if (filtroTourId !== 'todos' && Number(r.tour_id) !== Number(filtroTourId)) return false;
    if (busquedaReserva.trim()) {
      const q = busquedaReserva.trim().toLowerCase();
      const coincide =
        String(r.nombre_contacto || '').toLowerCase().includes(q) ||
        String(r.usuario_nombre || '').toLowerCase().includes(q) ||
        String(r.correo_contacto || '').toLowerCase().includes(q) ||
        String(r.usuario_correo || '').toLowerCase().includes(q) ||
        String(r.telefono_contacto || '').toLowerCase().includes(q) ||
        String(r.tour || '').toLowerCase().includes(q);
      if (!coincide) return false;
    }
    return true;
  });

  const manejarCambiarEstadoReserva = async (id, nuevoEstado) => {
    setAlerta({ tipo: '', texto: '' });
    try {
      await actualizarEstadoReservaApi(id, nuevoEstado, token);
      setReservas((prev) =>
        prev.map((r) => (Number(r.id) === Number(id) ? { ...r, estado: nuevoEstado } : r))
      );
      mostrarMensaje('success', `Reserva #${id} actualizada a "${nuevoEstado}".`);
    } catch (err) {
      mostrarMensaje('danger', err.message || 'Error al actualizar el estado de la reserva.');
    }
  };

  // ---------- Gestión de Tours ----------
  const abrirNuevoTour = () => {
    setTourEditandoId(null);
    setFormTour({
      ...FORM_TOUR_INICIAL,
      guia_id: guias[0]?.id ? String(guias[0].id) : ''
    });
    setMostrarFormTour(true);
  };

  const abrirEditarTour = (tour) => {
    setTourEditandoId(tour.id);
    setFormTour({
      nombre: tour.nombre || '',
      categoria: tour.categoria || 'Aventura',
      duracion: tour.duracion || '',
      precio: String(tour.precio || ''),
      max_personas: String(tour.max_personas || ''),
      guia_id: tour.guia_id ? String(tour.guia_id) : '',
      imagen: tour.imagen || 'img/iqq.jpg',
      ubicacion: tour.ubicacion || '',
      horarios: Array.isArray(tour.horarios) ? tour.horarios.join(', ') : '',
      incluye: Array.isArray(tour.incluye) ? tour.incluye.join('\n') : '',
      no_incluye: Array.isArray(tour.no_incluye) ? tour.no_incluye.join('\n') : '',
      recomendaciones: Array.isArray(tour.recomendaciones) ? tour.recomendaciones.join('\n') : '',
      que_llevar: Array.isArray(tour.que_llevar) ? tour.que_llevar.join('\n') : '',
      descripcion: tour.descripcion || ''
    });
    setMostrarFormTour(true);
  };

  const manejarGuardarTour = async (e) => {
    e.preventDefault();
    setGuardandoTour(true);
    setAlerta({ tipo: '', texto: '' });

    const payload = {
      nombre: formTour.nombre.trim(),
      categoria: formTour.categoria.trim(),
      duracion: formTour.duracion.trim(),
      precio: Number(formTour.precio),
      max_personas: Number(formTour.max_personas),
      guia_id: formTour.guia_id ? Number(formTour.guia_id) : null,
      imagen: formTour.imagen.trim() || 'img/iqq.jpg',
      ubicacion: formTour.ubicacion.trim() || 'Iquique, Región de Tarapacá',
      horarios: dividirListaTexto(formTour.horarios),
      incluye: dividirListaTexto(formTour.incluye),
      no_incluye: dividirListaTexto(formTour.no_incluye),
      recomendaciones: dividirListaTexto(formTour.recomendaciones),
      que_llevar: dividirListaTexto(formTour.que_llevar),
      descripcion: formTour.descripcion.trim()
    };

    try {
      if (tourEditandoId) {
        await actualizarTourApi(tourEditandoId, payload, token);
        mostrarMensaje('success', `Tour "${payload.nombre}" actualizado correctamente.`);
      } else {
        await crearTourApi(payload, token);
        mostrarMensaje('success', `Tour "${payload.nombre}" creado correctamente.`);
      }
      setMostrarFormTour(false);
      await cargarTodo();
    } catch (err) {
      mostrarMensaje('danger', err.message || 'No se pudo guardar el tour.');
    } finally {
      setGuardandoTour(false);
    }
  };

  const manejarEliminarTour = async (tour) => {
    if (!window.confirm(`¿Seguro que deseas eliminar el tour "${tour.nombre}"?`)) return;
    setAlerta({ tipo: '', texto: '' });
    try {
      await eliminarTourApi(tour.id, token);
      setTours((prev) => prev.filter((t) => Number(t.id) !== Number(tour.id)));
      mostrarMensaje('success', `Tour "${tour.nombre}" eliminado correctamente.`);
    } catch (err) {
      mostrarMensaje('danger', err.message || 'No se pudo eliminar el tour.');
    }
  };

  // ---------- Gestión de Guías ----------
  const abrirNuevoGuia = () => {
    setGuiaEditandoId(null);
    setFormGuia(FORM_GUIA_INICIAL);
    setMostrarFormGuia(true);
  };

  const abrirEditarGuia = (guia) => {
    setGuiaEditandoId(guia.id);
    setFormGuia({
      nombre: guia.nombre || '',
      titulo: guia.titulo || '',
      foto: guia.foto || 'img/iqq.jpg',
      experiencia_anos: String(guia.experiencia_anos ?? 1),
      especialidades: Array.isArray(guia.especialidades) ? guia.especialidades.join(', ') : '',
      idiomas: Array.isArray(guia.idiomas) ? guia.idiomas.join(', ') : '',
      descripcion: guia.descripcion || ''
    });
    setMostrarFormGuia(true);
  };

  const manejarGuardarGuia = async (e) => {
    e.preventDefault();
    setGuardandoGuia(true);
    setAlerta({ tipo: '', texto: '' });

    const payload = {
      nombre: formGuia.nombre.trim(),
      titulo: formGuia.titulo.trim(),
      foto: formGuia.foto.trim() || 'img/iqq.jpg',
      experiencia_anos: Number(formGuia.experiencia_anos) || 1,
      especialidades: dividirListaTexto(formGuia.especialidades),
      idiomas: dividirListaTexto(formGuia.idiomas),
      descripcion: formGuia.descripcion.trim()
    };

    try {
      if (guiaEditandoId) {
        await actualizarGuiaApi(guiaEditandoId, payload, token);
        mostrarMensaje('success', `Guía "${payload.nombre}" actualizado correctamente.`);
      } else {
        await crearGuiaApi(payload, token);
        mostrarMensaje('success', `Guía "${payload.nombre}" agregado correctamente.`);
      }
      setMostrarFormGuia(false);
      await cargarTodo();
    } catch (err) {
      mostrarMensaje('danger', err.message || 'No se pudo guardar el guía.');
    } finally {
      setGuardandoGuia(false);
    }
  };

  const manejarEliminarGuia = async (guia) => {
    if (!window.confirm(`¿Seguro que deseas eliminar al guía "${guia.nombre}"?`)) return;
    setAlerta({ tipo: '', texto: '' });
    try {
      await eliminarGuiaApi(guia.id, token);
      setGuias((prev) => prev.filter((g) => Number(g.id) !== Number(guia.id)));
      mostrarMensaje('success', `Guía "${guia.nombre}" eliminado correctamente.`);
    } catch (err) {
      mostrarMensaje('danger', err.message || 'No se pudo eliminar el guía.');
    }
  };

  // ---------- Reseñas y Usuarios ----------
  const manejarEliminarResena = async (resena) => {
    if (!window.confirm(`¿Eliminar la reseña de "${resena.autor_nombre}"?`)) return;
    setAlerta({ tipo: '', texto: '' });
    try {
      await eliminarResenaApi(resena.id, token);
      setResenas((prev) => prev.filter((r) => Number(r.id) !== Number(resena.id)));
      mostrarMensaje('success', `Reseña #${resena.id} eliminada correctamente.`);
    } catch (err) {
      mostrarMensaje('danger', err.message || 'No se pudo eliminar la reseña.');
    }
  };

  const manejarCambiarRol = async (u, nuevoRol) => {
    setAlerta({ tipo: '', texto: '' });
    try {
      const res = await actualizarRolUsuarioApi(u.id, nuevoRol, token);
      setUsuarios((prev) =>
        prev.map((item) => (Number(item.id) === Number(u.id) ? res.usuario : item))
      );
      mostrarMensaje('success', `Rol de "${u.nombre}" actualizado a "${res.usuario.rol}".`);
    } catch (err) {
      mostrarMensaje('danger', err.message || 'No se pudo cambiar el rol del usuario.');
    }
  };

  return (
    <div className="container my-4 my-md-5">
      {/* Cabecera */}
      <div className="card border-0 shadow-sm p-4 mb-4 bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <span className="badge bg-marca-suave text-marca mb-2">
              <i className="bi bi-shield-lock-fill me-1"></i>
              Administración Sarwiri Tours
            </span>
            <h1 className="h3 fw-bold mb-1">Panel de Administración</h1>
            <p className="text-muted small mb-0">
              Conectado como <strong>{usuario?.nombre}</strong> ({usuario?.correo})
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={cargarTodo}
              disabled={cargando}
              className="btn btn-sm btn-outline-secondary"
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Actualizar datos
            </button>
            <Link to="/mi-cuenta" className="btn btn-sm btn-outline-marca">
              <i className="bi bi-person-circle me-1"></i>
              Mi Cuenta
            </Link>
          </div>
        </div>
      </div>

      {/* Alerta global */}
      {alerta.texto && (
        <div className={`alert alert-${alerta.tipo} alert-dismissible fade show py-2 small`} role="alert">
          {alerta.texto}
          <button
            type="button"
            className="btn-close btn-sm"
            aria-label="Cerrar"
            onClick={() => setAlerta({ tipo: '', texto: '' })}
          ></button>
        </div>
      )}

      {/* Pestañas de navegación */}
      <ul className="nav nav-pills flex-wrap gap-2 mb-4">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${pestana === 'resumen' ? 'active bg-dark text-white' : 'bg-white border text-dark'}`}
            onClick={() => setPestana('resumen')}
          >
            <i className="bi bi-speedometer2 me-1"></i>
            Resumen
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${pestana === 'reservas' ? 'active bg-dark text-white' : 'bg-white border text-dark'}`}
            onClick={() => setPestana('reservas')}
          >
            <i className="bi bi-calendar-check me-1"></i>
            Reservas ({reservas.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${pestana === 'tours' ? 'active bg-dark text-white' : 'bg-white border text-dark'}`}
            onClick={() => setPestana('tours')}
          >
            <i className="bi bi-map me-1"></i>
            Tours ({tours.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${pestana === 'guias' ? 'active bg-dark text-white' : 'bg-white border text-dark'}`}
            onClick={() => setPestana('guias')}
          >
            <i className="bi bi-person-badge me-1"></i>
            Guías ({guias.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${pestana === 'comunidad' ? 'active bg-dark text-white' : 'bg-white border text-dark'}`}
            onClick={() => setPestana('comunidad')}
          >
            <i className="bi bi-chat-square-quote me-1"></i>
            Reseñas y Usuarios
          </button>
        </li>
      </ul>

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-marca" role="status"></div>
          <p className="text-muted small mt-2">Cargando panel administrativo...</p>
        </div>
      ) : (
        <>
          {/* ========== PESTAÑA 1: RESUMEN / MÉTRICAS ========== */}
          {pestana === 'resumen' && (
            <div>
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm p-3 h-100 bg-white">
                    <span className="small text-muted">Ingresos Confirmados</span>
                    <span className="fs-3 fw-bold text-marca mt-1">{formatoPrecio(ingresosTotales)}</span>
                    <span className="small text-muted mt-1">
                      De {reservasConfirmadas.length} reservas confirmadas
                    </span>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm p-3 h-100 bg-white">
                    <span className="small text-muted">Estado de Reservas</span>
                    <span className="fs-3 fw-bold text-dark mt-1">{reservas.length} totales</span>
                    <div className="d-flex flex-wrap gap-2 mt-2 small">
                      <span className="badge bg-warning text-dark">
                        {reservasPendientes.length} pend.
                      </span>
                      <span className="badge bg-success">{reservasConfirmadas.length} conf.</span>
                      <span className="badge bg-danger">{reservasCanceladas.length} canc.</span>
                    </div>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm p-3 h-100 bg-white">
                    <span className="small text-muted">Catálogo Activo</span>
                    <span className="fs-3 fw-bold text-dark mt-1">{tours.length} tours</span>
                    <span className="small text-muted mt-1">{guias.length} guías registrados</span>
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm p-3 h-100 bg-white">
                    <span className="small text-muted">Comunidad</span>
                    <span className="fs-3 fw-bold text-dark mt-1">{usuarios.length} usuarios</span>
                    <span className="small text-muted mt-1">{resenas.length} reseñas publicadas</span>
                  </div>
                </div>
              </div>

              <div className="card border-0 shadow-sm p-4 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h5 fw-bold mb-0">
                    Reservas Próximas / Activas ({reservasActivasProximas.length})
                  </h2>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-marca"
                    onClick={() => setPestana('reservas')}
                  >
                    Ver todas las reservas
                  </button>
                </div>

                {reservasActivasProximas.length === 0 ? (
                  <p className="text-muted small mb-0">No hay reservas activas para fechas futuras.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>#</th>
                          <th>Cliente</th>
                          <th>Tour</th>
                          <th>Fecha / Horario</th>
                          <th>Personas</th>
                          <th>Total</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservasActivasProximas.slice(0, 8).map((r) => (
                          <tr key={r.id}>
                            <td className="fw-semibold">#{r.id}</td>
                            <td>
                              <div className="fw-semibold">{r.nombre_contacto || r.usuario_nombre}</div>
                              <div className="small text-muted">{r.correo_contacto || r.usuario_correo}</div>
                            </td>
                            <td>{r.tour}</td>
                            <td>
                              <div>{formatearFechaLegible(r.fecha)}</div>
                              <div className="small text-muted">{r.horario}</div>
                            </td>
                            <td>{r.personas}</td>
                            <td className="fw-semibold">{formatoPrecio(r.total)}</td>
                            <td>
                              <span className={`badge text-capitalize ${badgeEstado(r.estado)}`}>
                                {r.estado}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========== PESTAÑA 2: GESTIÓN DE RESERVAS ========== */}
          {pestana === 'reservas' && (
            <div className="card border-0 shadow-sm p-4 bg-white">
              <div className="row g-2 mb-3 align-items-end">
                <div className="col-12 col-md-4">
                  <label className="form-label small fw-semibold mb-1">Buscar cliente o tour</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Nombre, correo, teléfono o tour..."
                    value={busquedaReserva}
                    onChange={(e) => setBusquedaReserva(e.target.value)}
                  />
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label small fw-semibold mb-1">Estado</label>
                  <select
                    className="form-select form-select-sm"
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="confirmada">Confirmada</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label small fw-semibold mb-1">Tour</label>
                  <select
                    className="form-select form-select-sm"
                    value={filtroTourId}
                    onChange={(e) => setFiltroTourId(e.target.value)}
                  >
                    <option value="todos">Todos los tours</option>
                    {tours.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-2 text-md-end">
                  <span className="small text-muted">{reservasFiltradas.length} resultados</span>
                </div>
              </div>

              {reservasFiltradas.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">
                  No se encontraron reservas con los filtros seleccionados.
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Cliente</th>
                        <th>Tour</th>
                        <th>Fecha y Horario</th>
                        <th>Pers.</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Cambiar Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservasFiltradas.map((r) => (
                        <tr key={r.id}>
                          <td className="fw-semibold">#{r.id}</td>
                          <td>
                            <div className="fw-semibold">{r.nombre_contacto || r.usuario_nombre}</div>
                            <div className="small text-muted">{r.correo_contacto || r.usuario_correo}</div>
                            {r.telefono_contacto && (
                              <div className="small text-muted">
                                <i className="bi bi-telephone me-1"></i>
                                {r.telefono_contacto}
                              </div>
                            )}
                          </td>
                          <td>{r.tour}</td>
                          <td>
                            <div className="fw-semibold">{formatearFechaLegible(r.fecha)}</div>
                            <div className="small text-muted">{r.horario || 'Por coordinar'}</div>
                          </td>
                          <td>{r.personas}</td>
                          <td className="fw-semibold text-marca">{formatoPrecio(r.total)}</td>
                          <td>
                            <span className={`badge text-capitalize ${badgeEstado(r.estado)}`}>
                              {r.estado}
                            </span>
                          </td>
                          <td style={{ minWidth: '170px' }}>
                            <div className="d-flex gap-1 align-items-center">
                              <select
                                className="form-select form-select-sm"
                                value={r.estado}
                                onChange={(e) => manejarCambiarEstadoReserva(r.id, e.target.value)}
                              >
                                <option value="pendiente">Pendiente</option>
                                <option value="confirmada">Confirmada</option>
                                <option value="cancelada">Cancelada</option>
                              </select>
                              {r.estado !== 'confirmada' && (
                                <button
                                  type="button"
                                  title="Confirmar rápido"
                                  className="btn btn-sm btn-outline-success"
                                  onClick={() => manejarCambiarEstadoReserva(r.id, 'confirmada')}
                                >
                                  <i className="bi bi-check-lg"></i>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ========== PESTAÑA 3: GESTIÓN DE TOURS ========== */}
          {pestana === 'tours' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Catálogo de Tours ({tours.length})</h2>
                <button type="button" className="btn btn-sm btn-marca" onClick={abrirNuevoTour}>
                  <i className="bi bi-plus-lg me-1"></i>
                  Nuevo Tour
                </button>
              </div>

              {mostrarFormTour && (
                <div className="card border-0 shadow-sm p-4 mb-4 bg-white">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h3 className="h5 fw-bold mb-0">
                      {tourEditandoId ? `Editar Tour #${tourEditandoId}` : 'Crear Nuevo Tour'}
                    </h3>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setMostrarFormTour(false)}
                    ></button>
                  </div>

                  <form onSubmit={manejarGuardarTour}>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Nombre del tour *</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={formTour.nombre}
                          onChange={(e) => setFormTour({ ...formTour, nombre: e.target.value })}
                        />
                      </div>
                      <div className="col-6 col-md-3">
                        <label className="form-label small fw-semibold">Categoría *</label>
                        <select
                          className="form-select"
                          value={formTour.categoria}
                          onChange={(e) => setFormTour({ ...formTour, categoria: e.target.value })}
                        >
                          <option value="Aventura">Aventura</option>
                          <option value="Cultura">Cultura</option>
                          <option value="Naturaleza">Naturaleza</option>
                        </select>
                      </div>
                      <div className="col-6 col-md-3">
                        <label className="form-label small fw-semibold">Duración *</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          placeholder="Ej: 3 horas"
                          value={formTour.duracion}
                          onChange={(e) => setFormTour({ ...formTour, duracion: e.target.value })}
                        />
                      </div>
                      <div className="col-6 col-md-3">
                        <label className="form-label small fw-semibold">Precio (CLP) *</label>
                        <input
                          type="number"
                          min="1"
                          className="form-control"
                          required
                          value={formTour.precio}
                          onChange={(e) => setFormTour({ ...formTour, precio: e.target.value })}
                        />
                      </div>
                      <div className="col-6 col-md-3">
                        <label className="form-label small fw-semibold">Cupo máximo *</label>
                        <input
                          type="number"
                          min="1"
                          className="form-control"
                          required
                          value={formTour.max_personas}
                          onChange={(e) => setFormTour({ ...formTour, max_personas: e.target.value })}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Guía asignado</label>
                        <select
                          className="form-select"
                          value={formTour.guia_id}
                          onChange={(e) => setFormTour({ ...formTour, guia_id: e.target.value })}
                        >
                          <option value="">Sin guía asignado</option>
                          {guias.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.nombre} ({g.titulo})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Ruta o URL de imagen</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="img/cerrodragoniqq.jpg"
                          value={formTour.imagen}
                          onChange={(e) => setFormTour({ ...formTour, imagen: e.target.value })}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Ubicación / Punto de encuentro</label>
                        <input
                          type="text"
                          className="form-control"
                          value={formTour.ubicacion}
                          onChange={(e) => setFormTour({ ...formTour, ubicacion: e.target.value })}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-semibold">Horarios (separados por coma)</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="09:30 - 12:30, 16:30 - 19:30"
                          value={formTour.horarios}
                          onChange={(e) => setFormTour({ ...formTour, horarios: e.target.value })}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-semibold">Descripción *</label>
                        <textarea
                          rows="3"
                          className="form-control"
                          required
                          value={formTour.descripcion}
                          onChange={(e) => setFormTour({ ...formTour, descripcion: e.target.value })}
                        ></textarea>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Qué incluye (una línea o coma)</label>
                        <textarea
                          rows="2"
                          className="form-control"
                          value={formTour.incluye}
                          onChange={(e) => setFormTour({ ...formTour, incluye: e.target.value })}
                        ></textarea>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Qué no incluye (una línea o coma)</label>
                        <textarea
                          rows="2"
                          className="form-control"
                          value={formTour.no_incluye}
                          onChange={(e) => setFormTour({ ...formTour, no_incluye: e.target.value })}
                        ></textarea>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Recomendaciones</label>
                        <textarea
                          rows="2"
                          className="form-control"
                          value={formTour.recomendaciones}
                          onChange={(e) => setFormTour({ ...formTour, recomendaciones: e.target.value })}
                        ></textarea>
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Qué llevar</label>
                        <textarea
                          rows="2"
                          className="form-control"
                          value={formTour.que_llevar}
                          onChange={(e) => setFormTour({ ...formTour, que_llevar: e.target.value })}
                        ></textarea>
                      </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <button
                        type="button"
                        className="btn btn-light border"
                        onClick={() => setMostrarFormTour(false)}
                      >
                        Cancelar
                      </button>
                      <button type="submit" disabled={guardandoTour} className="btn btn-marca">
                        {guardandoTour ? 'Guardando...' : tourEditandoId ? 'Guardar Cambios' : 'Crear Tour'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="card border-0 shadow-sm p-3 bg-white">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Tour</th>
                        <th>Categoría</th>
                        <th>Precio</th>
                        <th>Cupo</th>
                        <th>Guía</th>
                        <th className="text-end">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tours.map((t) => (
                        <tr key={t.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={assetUrl(t.imagen)}
                                alt={t.nombre}
                                className="rounded object-fit-cover"
                                style={{ width: 52, height: 38 }}
                                onError={(e) => {
                                  e.currentTarget.src = '/img/iqq.jpg';
                                }}
                              />
                              <div>
                                <div className="fw-semibold">{t.nombre}</div>
                                <div className="small text-muted">{t.duracion}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${claseBadge(t.categoria)}`}>{t.categoria}</span>
                          </td>
                          <td className="fw-semibold text-marca">{formatoPrecio(t.precio)}</td>
                          <td>{t.max_personas} pers.</td>
                          <td className="small">{t.guia_nombre || 'Sin asignar'}</td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-marca"
                                onClick={() => abrirEditarTour(t)}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => manejarEliminarTour(t)}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========== PESTAÑA 4: GESTIÓN DE GUÍAS ========== */}
          {pestana === 'guias' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Equipo de Guías ({guias.length})</h2>
                <button type="button" className="btn btn-sm btn-marca" onClick={abrirNuevoGuia}>
                  <i className="bi bi-person-plus-fill me-1"></i>
                  Nuevo Guía
                </button>
              </div>

              {mostrarFormGuia && (
                <div className="card border-0 shadow-sm p-4 mb-4 bg-white">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h3 className="h5 fw-bold mb-0">
                      {guiaEditandoId ? `Editar Guía #${guiaEditandoId}` : 'Agregar Nuevo Guía'}
                    </h3>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setMostrarFormGuia(false)}
                    ></button>
                  </div>

                  <form onSubmit={manejarGuardarGuia}>
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Nombre completo *</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={formGuia.nombre}
                          onChange={(e) => setFormGuia({ ...formGuia, nombre: e.target.value })}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Título / Especialidad principal *</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          placeholder="Ej: Guía Especialista en Aventura"
                          value={formGuia.titulo}
                          onChange={(e) => setFormGuia({ ...formGuia, titulo: e.target.value })}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Foto (ruta o URL)</label>
                        <input
                          type="text"
                          className="form-control"
                          value={formGuia.foto}
                          onChange={(e) => setFormGuia({ ...formGuia, foto: e.target.value })}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">Años de experiencia</label>
                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={formGuia.experiencia_anos}
                          onChange={(e) =>
                            setFormGuia({ ...formGuia, experiencia_anos: e.target.value })
                          }
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">
                          Especialidades (separadas por coma)
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          value={formGuia.especialidades}
                          onChange={(e) =>
                            setFormGuia({ ...formGuia, especialidades: e.target.value })
                          }
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label small fw-semibold">
                          Idiomas (separados por coma)
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          value={formGuia.idiomas}
                          onChange={(e) => setFormGuia({ ...formGuia, idiomas: e.target.value })}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-semibold">Descripción / Biografía *</label>
                        <textarea
                          rows="3"
                          className="form-control"
                          required
                          value={formGuia.descripcion}
                          onChange={(e) => setFormGuia({ ...formGuia, descripcion: e.target.value })}
                        ></textarea>
                      </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <button
                        type="button"
                        className="btn btn-light border"
                        onClick={() => setMostrarFormGuia(false)}
                      >
                        Cancelar
                      </button>
                      <button type="submit" disabled={guardandoGuia} className="btn btn-marca">
                        {guardandoGuia ? 'Guardando...' : guiaEditandoId ? 'Guardar Cambios' : 'Crear Guía'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="row g-3">
                {guias.map((g) => (
                  <div key={g.id} className="col-12 col-md-6">
                    <div className="card border-0 shadow-sm p-3 h-100 bg-white">
                      <div className="d-flex gap-3 align-items-start">
                        <img
                          src={assetUrl(g.foto)}
                          alt={g.nombre}
                          className="guia-avatar flex-shrink-0"
                          style={{ width: 72, height: 72 }}
                          onError={(e) => {
                            e.currentTarget.src = '/img/iqq.jpg';
                          }}
                        />
                        <div className="flex-grow-1">
                          <h3 className="h5 fw-bold mb-0">{g.nombre}</h3>
                          <p className="small text-marca mb-1">{g.titulo}</p>
                          <p className="small text-muted mb-2">
                            {g.experiencia_anos} años exp. &middot;{' '}
                            {Array.isArray(g.idiomas) ? g.idiomas.join(', ') : ''}
                          </p>
                          <p className="small mb-2">{g.descripcion}</p>
                          <div className="d-flex flex-wrap gap-1 mb-3">
                            {(g.especialidades || []).map((esp) => (
                              <span key={esp} className="badge text-bg-light border">
                                {esp}
                              </span>
                            ))}
                          </div>
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-marca"
                              onClick={() => abrirEditarGuia(g)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => manejarEliminarGuia(g)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========== PESTAÑA 5: RESEÑAS Y USUARIOS ========== */}
          {pestana === 'comunidad' && (
            <div className="d-flex flex-column gap-4">
              {/* Moderación de Reseñas */}
              <div className="card border-0 shadow-sm p-4 bg-white">
                <h2 className="h5 fw-bold mb-3">Moderación de Reseñas ({resenas.length})</h2>
                {resenas.length === 0 ? (
                  <p className="text-muted small mb-0">No hay reseñas registradas.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Autor</th>
                          <th>Calificación</th>
                          <th>Tour / Guía</th>
                          <th>Comentario</th>
                          <th>Fecha</th>
                          <th className="text-end">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {resenas.map((r) => (
                          <tr key={r.id}>
                            <td className="fw-semibold">{r.autor_nombre}</td>
                            <td>
                              <Estrellas valor={r.calificacion} mostrarNumero={false} />
                            </td>
                            <td className="small">
                              {r.tour_nombre && <div>Tour: {r.tour_nombre}</div>}
                              {r.guia_nombre && <div className="text-muted">Guía: {r.guia_nombre}</div>}
                            </td>
                            <td className="small" style={{ maxWidth: 320 }}>
                              {r.comentario}
                            </td>
                            <td className="small text-muted">{formatearFechaLegible(r.creado_en)}</td>
                            <td className="text-end">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => manejarEliminarResena(r)}
                              >
                                Eliminar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Gestión de Usuarios */}
              <div className="card border-0 shadow-sm p-4 bg-white">
                <h2 className="h5 fw-bold mb-3">Usuarios Registrados ({usuarios.length})</h2>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Correo</th>
                        <th>Registro</th>
                        <th>Rol Actual</th>
                        <th>Cambiar Rol</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usuarios.map((u) => {
                        const esPropioAdmin = Number(u.id) === Number(usuario?.id);
                        return (
                          <tr key={u.id}>
                            <td className="fw-semibold">#{u.id}</td>
                            <td>
                              {u.nombre}{' '}
                              {esPropioAdmin && (
                                <span className="badge text-bg-light border ms-1">Tú</span>
                              )}
                            </td>
                            <td className="small">{u.correo}</td>
                            <td className="small text-muted">{formatearFechaLegible(u.creado_en)}</td>
                            <td>
                              <span
                                className={`badge ${
                                  u.rol === 'admin' ? 'bg-dark text-white' : 'text-bg-light border'
                                }`}
                              >
                                {u.rol === 'admin' ? 'admin' : 'cliente / visitante'}
                              </span>
                            </td>
                            <td style={{ maxWidth: 190 }}>
                              <select
                                className="form-select form-select-sm"
                                value={u.rol}
                                disabled={esPropioAdmin}
                                title={
                                  esPropioAdmin
                                    ? 'No puedes cambiar tu propio rol de administrador'
                                    : 'Cambiar rol del usuario'
                                }
                                onChange={(e) => manejarCambiarRol(u, e.target.value)}
                              >
                                <option value="visitante">Cliente (visitante)</option>
                                <option value="admin">Administrador</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
