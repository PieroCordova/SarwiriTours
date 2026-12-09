// src/controllers/favoritosController.js
const db = require('../config/db');
const { formatearTour } = require('../utils/helpers');

// GET /api/favoritos - Lista los tours favoritos del usuario autenticado
const listarFavoritos = async (req, res, next) => {
  try {
    const usuarioId = req.usuario.id;

    const { rows } = await db.query(
      `SELECT t.*,
              g.nombre AS guia_nombre,
              COALESCE(ROUND(AVG(r.calificacion), 1), 0) AS calificacion_promedio,
              COUNT(r.id) AS total_resenas,
              f.creado_en AS guardado_en
       FROM favoritos f
       JOIN tours t ON f.tour_id = t.id
       LEFT JOIN guias g ON t.guia_id = g.id
       LEFT JOIN resenas r ON r.tour_id = t.id
       WHERE f.usuario_id = $1
       GROUP BY t.id, g.id, f.creado_en
       ORDER BY f.creado_en DESC`,
      [usuarioId]
    );

    return res.status(200).json(rows.map(formatearTour));
  } catch (error) {
    next(error);
  }
};

// POST /api/favoritos - Guarda un tour en favoritos del usuario
const agregarFavorito = async (req, res, next) => {
  try {
    const usuarioId = req.usuario.id;
    const tourId = req.body.tourId || req.body.tour_id;

    if (!tourId) {
      return res.status(400).json({ error: 'Debe indicar tourId' });
    }

    const { rows: tours } = await db.query('SELECT id FROM tours WHERE id = $1', [tourId]);
    if (tours.length === 0) {
      return res.status(404).json({ error: 'Tour no encontrado' });
    }

    await db.query(
      'INSERT INTO favoritos (usuario_id, tour_id) VALUES ($1, $2) ON CONFLICT (usuario_id, tour_id) DO NOTHING',
      [usuarioId, tourId]
    );

    return res.status(201).json({
      mensaje: 'Tour guardado en favoritos',
      tourId: Number(tourId)
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/favoritos/:tourId - Elimina un tour de favoritos del usuario
const eliminarFavorito = async (req, res, next) => {
  try {
    const usuarioId = req.usuario.id;
    const { tourId } = req.params;

    await db.query(
      'DELETE FROM favoritos WHERE usuario_id = $1 AND tour_id = $2',
      [usuarioId, tourId]
    );

    return res.status(200).json({
      mensaje: 'Tour eliminado de favoritos',
      tourId: Number(tourId)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarFavoritos,
  agregarFavorito,
  eliminarFavorito
};
