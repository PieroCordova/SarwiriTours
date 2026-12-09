// Servicio centralizado de comunicación con la API REST (y respaldo local inteligente)
import { GUIAS_RESPALDO, RESENAS_INICIALES, TOURS_RESPALDO } from '../data/datosRespaldo';
import { normalizarTexto } from '../utils/formato';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');
const API_BASE = `${API_URL}/api`;
const STORAGE_RESENAS = 'sarwiri_resenas_locales';
const STORAGE_RESERVAS = 'sarwiri_reservas_locales';

function obtenerHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function leerResenasLocales() {
  try {
    const raw = localStorage.getItem(STORAGE_RESENAS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function guardarResenaLocal(resena) {
  const actuales = leerResenasLocales();
  actuales.unshift(resena);
  localStorage.setItem(STORAGE_RESENAS, JSON.stringify(actuales));
}

function todasLasResenasLocales() {
  return [...leerResenasLocales(), ...RESENAS_INICIALES];
}

export function obtenerReservasLocales(usuarioCorreo) {
  try {
    const raw = localStorage.getItem(STORAGE_RESERVAS);
    const lista = raw ? JSON.parse(raw) : [];
    if (!usuarioCorreo) return lista;
    return lista.filter((r) => !r.usuario_correo || r.usuario_correo === usuarioCorreo);
  } catch {
    return [];
  }
}

function guardarReservaLocal(reserva) {
  try {
    const raw = localStorage.getItem(STORAGE_RESERVAS);
    const lista = raw ? JSON.parse(raw) : [];
    lista.unshift(reserva);
    localStorage.setItem(STORAGE_RESERVAS, JSON.stringify(lista));
  } catch {
    // Ignorar error de almacenamiento
  }
}

export function cancelarReservaLocal(id) {
  try {
    const raw = localStorage.getItem(STORAGE_RESERVAS);
    const lista = raw ? JSON.parse(raw) : [];
    const actualizadas = lista.map((r) => (Number(r.id) === Number(id) ? { ...r, estado: 'cancelada' } : r));
    localStorage.setItem(STORAGE_RESERVAS, JSON.stringify(actualizadas));
  } catch {
    // Ignorar error
  }
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;
  if (!res.ok) {
    const error = new Error(data?.error || `Error HTTP ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

// ---------- Autenticación ----------
export async function loginApi(correo, contrasena) {
  return fetchJson(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: obtenerHeaders(),
    body: JSON.stringify({ correo, contrasena })
  });
}

export async function registroApi(nombre, correo, contrasena) {
  return fetchJson(`${API_BASE}/auth/registro`, {
    method: 'POST',
    headers: obtenerHeaders(),
    body: JSON.stringify({ nombre, correo, contrasena })
  });
}

export async function perfilApi(token) {
  return fetchJson(`${API_BASE}/auth/perfil`, {
    headers: obtenerHeaders(token)
  });
}

// ---------- Tours y Disponibilidad ----------
export async function listarToursApi({ q = '', personas = '', categoria = '' } = {}) {
  try {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (personas) params.set('personas', personas);
    if (categoria) params.set('categoria', categoria);
    const qs = params.toString();
    const tours = await fetchJson(`${API_BASE}/tours${qs ? `?${qs}` : ''}`);
    return { tours, modoLocal: false };
  } catch {
    const resenas = todasLasResenasLocales();
    let filtrados = TOURS_RESPALDO.map((t) => {
      const resTour = resenas.filter((r) => Number(r.tour_id) === Number(t.id));
      const promedio = resTour.length
        ? Number((resTour.reduce((acc, r) => acc + Number(r.calificacion), 0) / resTour.length).toFixed(1))
        : t.calificacion_promedio;
      return {
        ...t,
        calificacion_promedio: promedio,
        total_resenas: resTour.length || t.total_resenas
      };
    });

    if (q && q.trim()) {
      const qNorm = normalizarTexto(q.trim());
      filtrados = filtrados.filter(
        (t) =>
          normalizarTexto(t.nombre).includes(qNorm) ||
          normalizarTexto(t.descripcion).includes(qNorm) ||
          normalizarTexto(t.categoria).includes(qNorm) ||
          normalizarTexto(t.ubicacion).includes(qNorm)
      );
    }

    if (personas && !isNaN(personas)) {
      filtrados = filtrados.filter((t) => Number(t.max_personas) >= Number(personas));
    }

    if (categoria && categoria.trim()) {
      const catNorm = normalizarTexto(categoria.trim());
      filtrados = filtrados.filter((t) => normalizarTexto(t.categoria) === catNorm);
    }

    return { tours: filtrados, modoLocal: true };
  }
}

export async function obtenerTourApi(id) {
  try {
    const tour = await fetchJson(`${API_BASE}/tours/${id}`);
    return { tour, modoLocal: false };
  } catch {
    const encontrado = TOURS_RESPALDO.find((t) => Number(t.id) === Number(id));
    if (!encontrado) return { tour: null, modoLocal: true };

    const resenas = todasLasResenasLocales().filter((r) => Number(r.tour_id) === Number(id));
    const guia = GUIAS_RESPALDO.find((g) => Number(g.id) === Number(encontrado.guia_id)) || null;
    const promedio = resenas.length
      ? Number((resenas.reduce((acc, r) => acc + Number(r.calificacion), 0) / resenas.length).toFixed(1))
      : encontrado.calificacion_promedio;

    return {
      tour: {
        ...encontrado,
        calificacion_promedio: promedio,
        total_resenas: resenas.length,
        guia,
        resenas
      },
      modoLocal: true
    };
  }
}

export async function obtenerDisponibilidadApi(id, fecha) {
  try {
    return await fetchJson(`${API_BASE}/tours/${id}/disponibilidad?fecha=${encodeURIComponent(fecha)}`);
  } catch {
    const tour = TOURS_RESPALDO.find((t) => Number(t.id) === Number(id));
    const maxP = tour ? tour.max_personas : 10;
    const reservasFecha = obtenerReservasLocales().filter(
      (r) => Number(r.tour_id) === Number(id) && r.fecha === fecha && r.estado !== 'cancelada'
    );
    const reservadas = reservasFecha.reduce((acc, r) => acc + Number(r.personas || 0), 0);
    return {
      tourId: Number(id),
      fecha,
      maxPersonas: maxP,
      personasReservadas: reservadas,
      cuposDisponibles: Math.max(0, maxP - reservadas),
      modoLocal: true
    };
  }
}

// ---------- Reseñas ----------
export async function crearResenaTourApi(tourId, { calificacion, comentario }, token, autorNombre) {
  try {
    return await fetchJson(`${API_BASE}/tours/${tourId}/resenas`, {
      method: 'POST',
      headers: obtenerHeaders(token),
      body: JSON.stringify({ calificacion, comentario })
    });
  } catch (err) {
    if (err.status && err.status < 500) throw err;
    const nueva = {
      id: Date.now(),
      tour_id: Number(tourId),
      guia_id: TOURS_RESPALDO.find((t) => Number(t.id) === Number(tourId))?.guia_id || null,
      autor_nombre: autorNombre || 'Turista',
      calificacion: Number(calificacion),
      comentario: comentario.trim(),
      creado_en: new Date().toISOString()
    };
    guardarResenaLocal(nueva);
    return { mensaje: 'Reseña guardada localmente', resena: nueva, modoLocal: true };
  }
}

export async function crearResenaGuiaApi(guiaId, { calificacion, comentario }, token, autorNombre) {
  try {
    return await fetchJson(`${API_BASE}/guias/${guiaId}/resenas`, {
      method: 'POST',
      headers: obtenerHeaders(token),
      body: JSON.stringify({ calificacion, comentario })
    });
  } catch (err) {
    if (err.status && err.status < 500) throw err;
    const nueva = {
      id: Date.now(),
      tour_id: null,
      guia_id: Number(guiaId),
      autor_nombre: autorNombre || 'Turista',
      calificacion: Number(calificacion),
      comentario: comentario.trim(),
      creado_en: new Date().toISOString()
    };
    guardarResenaLocal(nueva);
    return { mensaje: 'Reseña guardada localmente', resena: nueva, modoLocal: true };
  }
}

// ---------- Guías Turísticos ----------
export async function listarGuiasApi() {
  try {
    const guias = await fetchJson(`${API_BASE}/guias`);
    return { guias, modoLocal: false };
  } catch {
    const resenas = todasLasResenasLocales();
    const guias = GUIAS_RESPALDO.map((g) => {
      const toursGuia = TOURS_RESPALDO.filter((t) => Number(t.guia_id) === Number(g.id));
      const resGuia = resenas.filter((r) => Number(r.guia_id) === Number(g.id));
      const promedio = resGuia.length
        ? Number((resGuia.reduce((acc, r) => acc + Number(r.calificacion), 0) / resGuia.length).toFixed(1))
        : g.calificacion_promedio;
      return {
        ...g,
        calificacion_promedio: promedio,
        total_resenas: resGuia.length,
        tours: toursGuia
      };
    });
    return { guias, modoLocal: true };
  }
}

export async function obtenerGuiaApi(id) {
  try {
    const guia = await fetchJson(`${API_BASE}/guias/${id}`);
    return { guia, modoLocal: false };
  } catch {
    const g = GUIAS_RESPALDO.find((item) => Number(item.id) === Number(id));
    if (!g) return { guia: null, modoLocal: true };
    const resenas = todasLasResenasLocales()
      .filter((r) => Number(r.guia_id) === Number(id))
      .map((r) => ({
        ...r,
        tour_nombre: TOURS_RESPALDO.find((t) => Number(t.id) === Number(r.tour_id))?.nombre || null
      }));
    const toursGuia = TOURS_RESPALDO.filter((t) => Number(t.guia_id) === Number(id));
    const promedio = resenas.length
      ? Number((resenas.reduce((acc, r) => acc + Number(r.calificacion), 0) / resenas.length).toFixed(1))
      : g.calificacion_promedio;
    return {
      guia: {
        ...g,
        calificacion_promedio: promedio,
        total_resenas: resenas.length,
        tours: toursGuia,
        resenas
      },
      modoLocal: true
    };
  }
}

// ---------- Reservas ----------
export async function crearReservaApi(payload, token, usuario) {
  try {
    return await fetchJson(`${API_BASE}/reservas`, {
      method: 'POST',
      headers: obtenerHeaders(token),
      body: JSON.stringify(payload)
    });
  } catch (err) {
    if (err.status && err.status < 500) throw err;
    const tour = TOURS_RESPALDO.find((t) => Number(t.id) === Number(payload.tourId)) || TOURS_RESPALDO[0];
    const nueva = {
      id: Math.floor(1000 + Math.random() * 9000),
      estado: 'pendiente',
      tour: tour.nombre,
      tour_id: tour.id,
      categoria: tour.categoria,
      imagen_tour: tour.imagen,
      duracion: tour.duracion,
      ubicacion: tour.ubicacion,
      fecha: payload.fecha,
      horario: payload.horario || tour.horarios[0],
      personas: Number(payload.personas),
      total: Number(tour.precio) * Number(payload.personas),
      nombre_contacto: payload.nombre,
      correo_contacto: payload.correo,
      telefono_contacto: payload.telefono,
      usuario_correo: usuario?.correo || payload.correo,
      creado_en: new Date().toISOString(),
      modoLocal: true
    };
    guardarReservaLocal(nueva);
    return nueva;
  }
}

export async function obtenerMisReservasApi(token, usuarioCorreo) {
  try {
    const reservas = await fetchJson(`${API_BASE}/reservas/mias`, {
      headers: obtenerHeaders(token)
    });
    return { reservas, modoLocal: false };
  } catch {
    const locales = obtenerReservasLocales(usuarioCorreo);
    return { reservas: locales, modoLocal: true };
  }
}

export async function cancelarReservaApi(id, token) {
  try {
    return await fetchJson(`${API_BASE}/reservas/${id}/cancelar`, {
      method: 'PATCH',
      headers: obtenerHeaders(token)
    });
  } catch (err) {
    if (err.status && err.status < 500) throw err;
    cancelarReservaLocal(id);
    return { id: Number(id), estado: 'cancelada', modoLocal: true };
  }
}

// ---------- Favoritos ----------
export async function listarFavoritosApi(token) {
  return fetchJson(`${API_BASE}/favoritos`, {
    headers: obtenerHeaders(token)
  });
}

export async function agregarFavoritoApi(tourId, token) {
  return fetchJson(`${API_BASE}/favoritos`, {
    method: 'POST',
    headers: obtenerHeaders(token),
    body: JSON.stringify({ tourId })
  });
}

export async function eliminarFavoritoApi(tourId, token) {
  return fetchJson(`${API_BASE}/favoritos/${tourId}`, {
    method: 'DELETE',
    headers: obtenerHeaders(token)
  });
}

// ---------- Administración (solo rol admin) ----------
export async function listarTodasReservasApi(token) {
  return fetchJson(`${API_BASE}/reservas`, {
    headers: obtenerHeaders(token)
  });
}

export async function actualizarEstadoReservaApi(id, estado, token) {
  return fetchJson(`${API_BASE}/reservas/${id}/estado`, {
    method: 'PATCH',
    headers: obtenerHeaders(token),
    body: JSON.stringify({ estado })
  });
}

export async function crearTourApi(payload, token) {
  return fetchJson(`${API_BASE}/tours`, {
    method: 'POST',
    headers: obtenerHeaders(token),
    body: JSON.stringify(payload)
  });
}

export async function actualizarTourApi(id, payload, token) {
  return fetchJson(`${API_BASE}/tours/${id}`, {
    method: 'PUT',
    headers: obtenerHeaders(token),
    body: JSON.stringify(payload)
  });
}

export async function eliminarTourApi(id, token) {
  return fetchJson(`${API_BASE}/tours/${id}`, {
    method: 'DELETE',
    headers: obtenerHeaders(token)
  });
}

export async function crearGuiaApi(payload, token) {
  return fetchJson(`${API_BASE}/guias`, {
    method: 'POST',
    headers: obtenerHeaders(token),
    body: JSON.stringify(payload)
  });
}

export async function actualizarGuiaApi(id, payload, token) {
  return fetchJson(`${API_BASE}/guias/${id}`, {
    method: 'PUT',
    headers: obtenerHeaders(token),
    body: JSON.stringify(payload)
  });
}

export async function eliminarGuiaApi(id, token) {
  return fetchJson(`${API_BASE}/guias/${id}`, {
    method: 'DELETE',
    headers: obtenerHeaders(token)
  });
}

export async function listarTodasResenasAdminApi(token) {
  return fetchJson(`${API_BASE}/resenas`, {
    headers: obtenerHeaders(token)
  });
}

export async function eliminarResenaApi(id, token) {
  return fetchJson(`${API_BASE}/resenas/${id}`, {
    method: 'DELETE',
    headers: obtenerHeaders(token)
  });
}

export async function listarUsuariosAdminApi(token) {
  return fetchJson(`${API_BASE}/usuarios`, {
    headers: obtenerHeaders(token)
  });
}

export async function actualizarRolUsuarioApi(id, rol, token) {
  return fetchJson(`${API_BASE}/usuarios/${id}/rol`, {
    method: 'PATCH',
    headers: obtenerHeaders(token),
    body: JSON.stringify({ rol })
  });
}
