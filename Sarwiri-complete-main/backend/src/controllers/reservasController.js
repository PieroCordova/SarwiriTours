// src/controllers/reservasController.js
const db = require('../config/db');
const { parsearJsonSeguro } = require('../utils/helpers');

// Función auxiliar para obtener la fecha de hoy en formato AAAA-MM-DD (hora local)
const obtenerFechaHoy = () => {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
};

// POST /api/reservas - Crea una nueva reserva (Usuario autenticado)
const crearReserva = async (req, res, next) => {
  try {
    const usuarioId = req.usuario.id;
    const {
      tourId,
      tour_id,
      fecha,
      horario,
      personas,
      nombre,
      nombre_contacto,
      correo,
      correo_contacto,
      telefono,
      telefono_contacto
    } = req.body;

    const idTour = tourId || tour_id;
    const nombreFinal = (nombre || nombre_contacto || req.usuario.nombre || '').trim();
    const correoFinal = (correo || correo_contacto || req.usuario.correo || '').trim().toLowerCase();
    const telefonoFinal = (telefono || telefono_contacto || '').trim();

    if (!idTour || !fecha || !personas || !nombreFinal || !correoFinal) {
      return res.status(400).json({
        error: 'Los campos tourId, fecha, personas, nombre y correo son obligatorios'
      });
    }

    const numPersonas = Number(personas);
    if (isNaN(numPersonas) || numPersonas < 1) {
      return res.status(400).json({ error: 'La cantidad de personas debe ser un número entero mayor o igual a 1' });
    }

    const hoyStr = obtenerFechaHoy();
    if (fecha < hoyStr) {
      return res.status(400).json({
        error: 'La fecha de la reserva no puede ser anterior a hoy'
      });
    }

    const { rows: tours } = await db.query('SELECT * FROM tours WHERE id = $1', [idTour]);
    if (tours.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    const tour = tours[0];

    if (numPersonas > tour.max_personas) {
      return res.status(400).json({
        error: `La cantidad de personas no puede superar el máximo permitido para este tour (${tour.max_personas} personas)`
      });
    }

    const { rows: resultadoReservas } = await db.query(
      "SELECT COALESCE(SUM(personas), 0) AS total_reservadas FROM reservas WHERE tour_id = $1 AND fecha = $2 AND estado != 'cancelada'",
      [idTour, fecha]
    );

    const personasReservadas = Number(resultadoReservas[0].total_reservadas);
    const cuposDisponibles = tour.max_personas - personasReservadas;

    if (numPersonas > cuposDisponibles) {
      return res.status(409).json({
        error: `No hay cupos suficientes para la fecha seleccionada. Cupos disponibles: ${cuposDisponibles}`
      });
    }

    const horariosDisponibles = parsearJsonSeguro(tour.horarios, ['Por coordinar']);
    const horarioFinal = (horario && String(horario).trim()) || horariosDisponibles[0] || 'Por coordinar';

    const total = tour.precio * numPersonas;

    const { rows: resultado } = await db.query(
      `INSERT INTO reservas 
       (usuario_id, tour_id, fecha, horario, personas, total, nombre_contacto, correo_contacto, telefono_contacto, estado) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pendiente') RETURNING id`,
      [usuarioId, idTour, fecha, horarioFinal, numPersonas, total, nombreFinal, correoFinal, telefonoFinal]
    );

    return res.status(201).json({
      id: resultado[0].id,
      estado: 'pendiente',
      tour: tour.nombre,
      tour_id: tour.id,
      fecha,
      horario: horarioFinal,
      personas: numPersonas,
      total
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reservas/mias - Lista las reservas del usuario autenticado
const obtenerMisReservas = async (req, res, next) => {
  try {
    const usuarioId = req.usuario.id;

    const { rows: reservas } = await db.query(
      `SELECT r.id, r.fecha, r.horario, r.personas, r.total, r.estado, r.creado_en,
              r.nombre_contacto, r.correo_contacto, r.telefono_contacto,
              t.id AS tour_id, t.nombre AS tour, t.categoria, t.precio AS precio_unitario,
              t.imagen AS imagen_tour, t.duracion, t.ubicacion
       FROM reservas r
       JOIN tours t ON r.tour_id = t.id
       WHERE r.usuario_id = $1
       ORDER BY r.fecha DESC, r.creado_en DESC`,
      [usuarioId]
    );

    return res.status(200).json(reservas);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reservas/:id/cancelar - Permite al usuario cancelar su propia reserva pendiente
const cancelarMiReserva = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuarioId = req.usuario.id;

    const { rows: reservasExistentes } = await db.query(
      'SELECT * FROM reservas WHERE id = $1 AND usuario_id = $2',
      [id, usuarioId]
    );

    if (reservasExistentes.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    const reserva = reservasExistentes[0];
    if (reserva.estado === 'cancelada') {
      return res.status(400).json({ error: 'La reserva ya se encuentra cancelada' });
    }

    await db.query("UPDATE reservas SET estado = 'cancelada' WHERE id = $1", [id]);

    return res.status(200).json({
      mensaje: 'Reserva cancelada correctamente',
      id: Number(id),
      estado: 'cancelada'
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reservas - Lista todas las reservas (solo admin)
const listarTodasReservas = async (req, res, next) => {
  try {
    const { rows: reservas } = await db.query(
      `SELECT r.id, r.fecha, r.horario, r.personas, r.total, r.estado, r.creado_en,
              r.nombre_contacto, r.correo_contacto, r.telefono_contacto,
              t.id AS tour_id, t.nombre AS tour,
              u.id AS usuario_id, u.nombre AS usuario_nombre, u.correo AS usuario_correo
       FROM reservas r
       JOIN tours t ON r.tour_id = t.id
       JOIN usuarios u ON r.usuario_id = u.id
       ORDER BY r.creado_en DESC`
    );

    return res.status(200).json(reservas);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reservas/:id/estado - Modificar estado de una reserva (solo admin)
const actualizarEstadoReserva = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosPermitidos = ['pendiente', 'confirmada', 'cancelada'];
    if (!estado || !estadosPermitidos.includes(estado.toLowerCase())) {
      return res.status(400).json({
        error: `Estado inválido. Valores permitidos: ${estadosPermitidos.join(', ')}`
      });
    }

    const estadoFinal = estado.toLowerCase();

    const { rows: reservasExistentes } = await db.query('SELECT * FROM reservas WHERE id = $1', [id]);
    if (reservasExistentes.length === 0) {
      return res.status(404).json({ error: 'Reserva no encontrada' });
    }

    await db.query('UPDATE reservas SET estado = $1 WHERE id = $2', [estadoFinal, id]);

    return res.status(200).json({
      mensaje: 'Estado de reserva actualizado con éxito',
      id: Number(id),
      estado: estadoFinal
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  crearReserva,
  obtenerMisReservas,
  cancelarMiReserva,
  listarTodasReservas,
  actualizarEstadoReserva
};
