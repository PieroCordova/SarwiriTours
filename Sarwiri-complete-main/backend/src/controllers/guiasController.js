// src/controllers/guiasController.js
const db = require('../config/db');
const { parsearJsonSeguro, formatearTour } = require('../utils/helpers');

function formatearGuia(row, toursAsociados = [], resenas = []) {
  return {
    id: row.id,
    nombre: row.nombre,
    titulo: row.titulo,
    foto: row.foto,
    descripcion: row.descripcion,
    experiencia_anos: Number(row.experiencia_anos || 1),
    especialidades: parsearJsonSeguro(row.especialidades, []),
    idiomas: parsearJsonSeguro(row.idiomas, ['Español']),
    calificacion_promedio: Number(Number(row.calificacion_promedio || 5).toFixed(1)),
    total_resenas: Number(row.total_resenas || 0),
    tours: toursAsociados,
    resenas
  };
}

// GET /api/guias - Lista los guías turísticos con su calificación y tours asociados
const listarGuias = async (req, res, next) => {
  try {
    const { rows: guiasRows } = await db.query(
      `SELECT g.*,
              COALESCE(ROUND(AVG(r.calificacion), 1), 5.0) AS calificacion_promedio,
              COUNT(r.id) AS total_resenas
       FROM guias g
       LEFT JOIN resenas r ON r.guia_id = g.id
       GROUP BY g.id
       ORDER BY g.id ASC`
    );

    const { rows: toursRows } = await db.query('SELECT * FROM tours ORDER BY id ASC');
    const toursFormateados = toursRows.map(formatearTour);

    const guias = guiasRows.map((g) => {
      const toursGuia = toursFormateados.filter((t) => Number(t.guia_id) === Number(g.id));
      return formatearGuia(g, toursGuia);
    });

    return res.status(200).json(guias);
  } catch (error) {
    next(error);
  }
};

// GET /api/guias/:id - Perfil individual de un guía con tours y reseñas
const obtenerGuiaPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows: guiasRows } = await db.query(
      `SELECT g.*,
              COALESCE(ROUND(AVG(r.calificacion), 1), 5.0) AS calificacion_promedio,
              COUNT(r.id) AS total_resenas
       FROM guias g
       LEFT JOIN resenas r ON r.guia_id = g.id
       WHERE g.id = $1
       GROUP BY g.id`,
      [id]
    );

    if (guiasRows.length === 0) {
      return res.status(404).json({ error: 'Guía turístico no encontrado' });
    }

    const { rows: toursRows } = await db.query('SELECT * FROM tours WHERE guia_id = $1 ORDER BY id ASC', [id]);
    const { rows: resenas } = await db.query(
      `SELECT r.id, r.tour_id, r.guia_id, r.autor_nombre, r.calificacion, r.comentario, r.creado_en,
              t.nombre AS tour_nombre
       FROM resenas r
       LEFT JOIN tours t ON r.tour_id = t.id
       WHERE r.guia_id = $1
       ORDER BY r.creado_en DESC`,
      [id]
    );

    return res.status(200).json(formatearGuia(guiasRows[0], toursRows.map(formatearTour), resenas));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarGuias,
  obtenerGuiaPorId
};
