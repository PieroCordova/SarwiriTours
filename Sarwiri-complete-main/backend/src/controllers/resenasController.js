// src/controllers/resenasController.js
const db = require('../config/db');

// GET /api/tours/:id/resenas - Lista las reseñas de un tour
const listarResenasTour = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows: tours } = await db.query('SELECT id FROM tours WHERE id = $1', [id]);
    if (tours.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    const { rows: resenas } = await db.query(
      `SELECT id, tour_id, guia_id, usuario_id, autor_nombre, calificacion, comentario, creado_en
       FROM resenas
       WHERE tour_id = $1
       ORDER BY creado_en DESC`,
      [id]
    );

    const total = resenas.length;
    const promedio = total > 0
      ? Number((resenas.reduce((acc, r) => acc + Number(r.calificacion), 0) / total).toFixed(1))
      : 0;

    return res.status(200).json({
      tourId: Number(id),
      calificacion_promedio: promedio,
      total_resenas: total,
      resenas
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/tours/:id/resenas - Crea una reseña para un tour (Usuario autenticado)
const crearResenaTour = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { calificacion, comentario } = req.body;
    const usuarioId = req.usuario.id;
    const autorNombre = req.usuario.nombre || 'Turista';

    const nota = Number(calificacion);
    if (isNaN(nota) || nota < 1 || nota > 5) {
      return res.status(400).json({ error: 'La calificación debe ser un número entre 1 y 5 estrellas' });
    }

    if (!comentario || String(comentario).trim().length < 5) {
      return res.status(400).json({ error: 'El comentario debe tener al menos 5 caracteres' });
    }

    const { rows: tours } = await db.query('SELECT id, guia_id FROM tours WHERE id = $1', [id]);
    if (tours.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    const guiaId = tours[0].guia_id || null;

    const { rows: resultado } = await db.query(
      `INSERT INTO resenas (tour_id, guia_id, usuario_id, autor_nombre, calificacion, comentario)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [id, guiaId, usuarioId, autorNombre, Math.round(nota), String(comentario).trim()]
    );

    const { rows: creada } = await db.query('SELECT * FROM resenas WHERE id = $1', [resultado[0].id]);

    return res.status(201).json({
      mensaje: 'Reseña publicada con éxito',
      resena: creada[0]
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/guias/:id/resenas - Crea una reseña directa para un guía turístico (Usuario autenticado)
const crearResenaGuia = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { calificacion, comentario } = req.body;
    const usuarioId = req.usuario.id;
    const autorNombre = req.usuario.nombre || 'Turista';

    const nota = Number(calificacion);
    if (isNaN(nota) || nota < 1 || nota > 5) {
      return res.status(400).json({ error: 'La calificación debe ser un número entre 1 y 5 estrellas' });
    }

    if (!comentario || String(comentario).trim().length < 5) {
      return res.status(400).json({ error: 'El comentario debe tener al menos 5 caracteres' });
    }

    const { rows: guias } = await db.query('SELECT id FROM guias WHERE id = $1', [id]);
    if (guias.length === 0) {
      return res.status(404).json({ error: 'Guía turístico no encontrado' });
    }

    const { rows: resultado } = await db.query(
      `INSERT INTO resenas (tour_id, guia_id, usuario_id, autor_nombre, calificacion, comentario)
       VALUES (NULL, $1, $2, $3, $4, $5) RETURNING id`,
      [id, usuarioId, autorNombre, Math.round(nota), String(comentario).trim()]
    );

    const { rows: creada } = await db.query('SELECT * FROM resenas WHERE id = $1', [resultado[0].id]);

    return res.status(201).json({
      mensaje: 'Calificación del guía registrada con éxito',
      resena: creada[0]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarResenasTour,
  crearResenaTour,
  crearResenaGuia
};
