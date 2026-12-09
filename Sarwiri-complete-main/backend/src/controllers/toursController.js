// src/controllers/toursController.js
const db = require('../config/db');
const { normalizarTexto, parsearJsonSeguro, serializarLista, formatearTour } = require('../utils/helpers');

const BASE_TOUR_SELECT = `
  SELECT t.*,
         g.nombre AS guia_nombre,
         g.titulo AS guia_titulo,
         g.foto AS guia_foto,
         COALESCE(ROUND(AVG(r.calificacion), 1), 0) AS calificacion_promedio,
         COUNT(r.id) AS total_resenas
  FROM tours t
  LEFT JOIN guias g ON t.guia_id = g.id
  LEFT JOIN resenas r ON r.tour_id = t.id
`;

// GET /api/tours - Lista tours con filtros opcionales (q sin tildes, personas, categoria)
const listarTours = async (req, res, next) => {
  try {
    const { q, personas, categoria } = req.query;
    let query = `${BASE_TOUR_SELECT} WHERE 1=1`;
    const params = [];

    if (personas && !isNaN(personas)) {
      query += ' AND t.max_personas >= ?';
      params.push(Number(personas));
    }

    if (categoria && categoria.trim() !== '') {
      query += ' AND LOWER(t.categoria) = ?';
      params.push(categoria.trim().toLowerCase());
    }

    query += ' GROUP BY t.id ORDER BY t.id ASC';

    const [rows] = await db.query(query, params);
    let tours = rows.map(formatearTour);

    // Filtro en memoria insensible a tildes y mayúsculas
    if (q && q.trim() !== '') {
      const qNorm = normalizarTexto(q.trim());
      tours = tours.filter((t) =>
        normalizarTexto(t.nombre).includes(qNorm) ||
        normalizarTexto(t.descripcion).includes(qNorm) ||
        normalizarTexto(t.categoria).includes(qNorm) ||
        normalizarTexto(t.ubicacion).includes(qNorm)
      );
    }

    return res.status(200).json(tours);
  } catch (error) {
    next(error);
  }
};

// GET /api/tours/:id - Detalle completo de un tour específico (incluye guía y reseñas)
const obtenerTourPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(`${BASE_TOUR_SELECT} WHERE t.id = ? GROUP BY t.id`, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    const tour = formatearTour(rows[0]);

    let guia = null;
    if (tour.guia_id) {
      const [guiasRows] = await db.query(
        `SELECT g.*,
                COALESCE(ROUND(AVG(r.calificacion), 1), 5.0) AS calificacion_promedio,
                COUNT(r.id) AS total_resenas
         FROM guias g
         LEFT JOIN resenas r ON r.guia_id = g.id
         WHERE g.id = ?
         GROUP BY g.id`,
        [tour.guia_id]
      );
      if (guiasRows.length > 0) {
        const g = guiasRows[0];
        guia = {
          id: g.id,
          nombre: g.nombre,
          titulo: g.titulo,
          foto: g.foto,
          descripcion: g.descripcion,
          experiencia_anos: g.experiencia_anos,
          especialidades: parsearJsonSeguro(g.especialidades, []),
          idiomas: parsearJsonSeguro(g.idiomas, []),
          calificacion_promedio: Number(g.calificacion_promedio || 5),
          total_resenas: Number(g.total_resenas || 0)
        };
      }
    }

    const [resenas] = await db.query(
      `SELECT id, tour_id, guia_id, usuario_id, autor_nombre, calificacion, comentario, creado_en
       FROM resenas
       WHERE tour_id = ?
       ORDER BY creado_en DESC`,
      [id]
    );

    return res.status(200).json({
      ...tour,
      guia,
      resenas
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tours/:id/disponibilidad?fecha=YYYY-MM-DD - Cupos disponibles por fecha
const obtenerDisponibilidad = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fecha } = req.query;

    if (!fecha) {
      return res.status(400).json({ error: 'Debe especificar el parámetro fecha (ej: ?fecha=2026-11-20)' });
    }

    const [tours] = await db.query('SELECT * FROM tours WHERE id = ?', [id]);
    if (tours.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    const tour = tours[0];

    const [resultadoReservas] = await db.query(
      "SELECT COALESCE(SUM(personas), 0) AS total_reservadas FROM reservas WHERE tour_id = ? AND fecha = ? AND estado != 'cancelada'",
      [id, fecha]
    );

    const personasReservadas = Number(resultadoReservas[0].total_reservadas);
    const cuposDisponibles = Math.max(0, tour.max_personas - personasReservadas);

    return res.status(200).json({
      tourId: tour.id,
      nombre: tour.nombre,
      fecha,
      maxPersonas: tour.max_personas,
      personasReservadas,
      cuposDisponibles
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/tours - Crear un nuevo tour (solo admin)
const crearTour = async (req, res, next) => {
  try {
    const {
      nombre,
      categoria,
      duracion,
      precio,
      max_personas,
      maxPersonas,
      imagen,
      galeria,
      horarios,
      ubicacion,
      incluye,
      no_incluye,
      recomendaciones,
      que_llevar,
      guia_id,
      descripcion
    } = req.body;

    const capacidad = max_personas || maxPersonas;

    if (!nombre || !categoria || !duracion || precio === undefined || capacidad === undefined || !descripcion) {
      return res.status(400).json({
        error: 'Todos los campos son obligatorios: nombre, categoria, duracion, precio, max_personas, imagen, descripcion'
      });
    }

    if (Number(precio) <= 0 || Number(capacidad) <= 0) {
      return res.status(400).json({ error: 'El precio y la capacidad máxima deben ser números mayores a 0' });
    }

    const imagenDefecto = (imagen || 'img/default-tour.jpg').trim();

    const [resultado] = await db.query(
      `INSERT INTO tours
       (nombre, categoria, duracion, precio, max_personas, imagen, galeria, horarios, ubicacion, incluye, no_incluye, recomendaciones, que_llevar, guia_id, descripcion)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nombre.trim(),
        categoria.trim(),
        duracion.trim(),
        Number(precio),
        Number(capacidad),
        imagenDefecto,
        serializarLista(galeria, [imagenDefecto]),
        serializarLista(horarios, ['09:30 - 12:30']),
        ubicacion ? ubicacion.trim() : 'Iquique, Región de Tarapacá',
        serializarLista(incluye, []),
        serializarLista(no_incluye, []),
        serializarLista(recomendaciones, []),
        serializarLista(que_llevar, []),
        guia_id || null,
        descripcion.trim()
      ]
    );

    const [nuevoTour] = await db.query('SELECT * FROM tours WHERE id = ?', [resultado.insertId]);

    return res.status(201).json({
      mensaje: 'Tour creado exitosamente',
      tour: formatearTour(nuevoTour[0])
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tours/:id - Modificar un tour existente (solo admin)
const actualizarTour = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      nombre,
      categoria,
      duracion,
      precio,
      max_personas,
      maxPersonas,
      imagen,
      galeria,
      horarios,
      ubicacion,
      incluye,
      no_incluye,
      recomendaciones,
      que_llevar,
      guia_id,
      descripcion
    } = req.body;

    const [toursExistentes] = await db.query('SELECT * FROM tours WHERE id = ?', [id]);
    if (toursExistentes.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    const tourActual = toursExistentes[0];
    const nuevoNombre = nombre !== undefined ? nombre.trim() : tourActual.nombre;
    const nuevaCategoria = categoria !== undefined ? categoria.trim() : tourActual.categoria;
    const nuevaDuracion = duracion !== undefined ? duracion.trim() : tourActual.duracion;
    const nuevoPrecio = precio !== undefined ? Number(precio) : tourActual.precio;
    const capacidad = max_personas !== undefined ? max_personas : maxPersonas;
    const nuevaCapacidad = capacidad !== undefined ? Number(capacidad) : tourActual.max_personas;
    const nuevaImagen = imagen !== undefined ? imagen.trim() : tourActual.imagen;
    const nuevaDescripcion = descripcion !== undefined ? descripcion.trim() : tourActual.descripcion;
    const nuevaUbicacion = ubicacion !== undefined ? ubicacion.trim() : tourActual.ubicacion;
    const nuevaGaleria = galeria !== undefined ? serializarLista(galeria) : tourActual.galeria;
    const nuevosHorarios = horarios !== undefined ? serializarLista(horarios) : tourActual.horarios;
    const nuevoIncluye = incluye !== undefined ? serializarLista(incluye) : tourActual.incluye;
    const nuevoNoIncluye = no_incluye !== undefined ? serializarLista(no_incluye) : tourActual.no_incluye;
    const nuevasRecs = recomendaciones !== undefined ? serializarLista(recomendaciones) : tourActual.recomendaciones;
    const nuevoQueLlevar = que_llevar !== undefined ? serializarLista(que_llevar) : tourActual.que_llevar;
    const nuevoGuiaId = guia_id !== undefined ? guia_id : tourActual.guia_id;

    await db.query(
      `UPDATE tours SET
       nombre = ?, categoria = ?, duracion = ?, precio = ?, max_personas = ?, imagen = ?,
       galeria = ?, horarios = ?, ubicacion = ?, incluye = ?, no_incluye = ?,
       recomendaciones = ?, que_llevar = ?, guia_id = ?, descripcion = ?
       WHERE id = ?`,
      [
        nuevoNombre, nuevaCategoria, nuevaDuracion, nuevoPrecio, nuevaCapacidad, nuevaImagen,
        nuevaGaleria, nuevosHorarios, nuevaUbicacion, nuevoIncluye, nuevoNoIncluye,
        nuevasRecs, nuevoQueLlevar, nuevoGuiaId, nuevaDescripcion, id
      ]
    );

    const [tourModificado] = await db.query('SELECT * FROM tours WHERE id = ?', [id]);

    return res.status(200).json({
      mensaje: 'Tour modificado exitosamente',
      tour: formatearTour(tourModificado[0])
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tours/:id - Eliminar un tour (solo admin)
const eliminarTour = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [toursExistentes] = await db.query('SELECT * FROM tours WHERE id = ?', [id]);
    if (toursExistentes.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    await db.query('DELETE FROM tours WHERE id = ?', [id]);

    return res.status(200).json({
      mensaje: 'Tour eliminado correctamente'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarTours,
  obtenerTourPorId,
  obtenerDisponibilidad,
  crearTour,
  actualizarTour,
  eliminarTour
};
