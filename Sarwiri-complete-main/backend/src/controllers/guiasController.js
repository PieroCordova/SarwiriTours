// src/controllers/guiasController.js
const db = require('../config/db');
const { parsearJsonSeguro, serializarLista, formatearTour } = require('../utils/helpers');

function serializarListaFlexible(valor, respaldo = []) {
  if (Array.isArray(valor)) {
    return JSON.stringify(valor.map((v) => String(v).trim()).filter(Boolean));
  }
  if (typeof valor === 'string') {
    const limpio = valor.trim();
    if (!limpio) return JSON.stringify(respaldo);
    if (limpio.startsWith('[')) return serializarLista(limpio, respaldo);
    const items = limpio.split(',').map((s) => s.trim()).filter(Boolean);
    return JSON.stringify(items.length > 0 ? items : respaldo);
  }
  return JSON.stringify(respaldo);
}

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

// POST /api/guias - Crear un nuevo guía turístico (solo admin)
const crearGuia = async (req, res, next) => {
  try {
    const {
      nombre,
      titulo,
      foto,
      imagen,
      descripcion,
      experiencia_anos,
      experiencia,
      especialidades,
      idiomas
    } = req.body;

    if (!nombre || !String(nombre).trim() || !descripcion || !String(descripcion).trim()) {
      return res.status(400).json({
        error: 'Los campos nombre y descripcion son obligatorios'
      });
    }

    const tituloFinal = (titulo && String(titulo).trim()) || 'Guía Turístico Certificado';
    const fotoFinal = (foto || imagen || 'img/iqq.jpg').trim();
    const aniosFinal = Math.max(0, Number(experiencia_anos ?? experiencia ?? 1) || 1);

    const { rows } = await db.query(
      `INSERT INTO guias (nombre, titulo, foto, descripcion, experiencia_anos, especialidades, idiomas)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        String(nombre).trim(),
        tituloFinal,
        fotoFinal,
        String(descripcion).trim(),
        aniosFinal,
        serializarListaFlexible(especialidades, ['Turismo Local']),
        serializarListaFlexible(idiomas, ['Español'])
      ]
    );

    return res.status(201).json({
      mensaje: 'Guía turístico creado exitosamente',
      guia: formatearGuia(rows[0], [], [])
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/guias/:id - Modificar un guía existente (solo admin)
const actualizarGuia = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      nombre,
      titulo,
      foto,
      imagen,
      descripcion,
      experiencia_anos,
      experiencia,
      especialidades,
      idiomas
    } = req.body;

    const { rows: existentes } = await db.query('SELECT * FROM guias WHERE id = $1', [id]);
    if (existentes.length === 0) {
      return res.status(404).json({ error: 'Guía turístico no encontrado' });
    }

    const actual = existentes[0];
    const nuevoNombre = nombre !== undefined ? String(nombre).trim() : actual.nombre;
    const nuevoTitulo = titulo !== undefined ? String(titulo).trim() : actual.titulo;
    const fotoEntrante = foto !== undefined ? foto : imagen;
    const nuevaFoto = fotoEntrante !== undefined ? String(fotoEntrante).trim() : actual.foto;
    const nuevaDesc = descripcion !== undefined ? String(descripcion).trim() : actual.descripcion;
    const expEntrante = experiencia_anos !== undefined ? experiencia_anos : experiencia;
    const nuevaExp = expEntrante !== undefined ? Math.max(0, Number(expEntrante) || 0) : actual.experiencia_anos;
    const nuevasEsp =
      especialidades !== undefined ? serializarListaFlexible(especialidades, []) : actual.especialidades;
    const nuevosIdiomas =
      idiomas !== undefined ? serializarListaFlexible(idiomas, ['Español']) : actual.idiomas;

    const { rows: actualizados } = await db.query(
      `UPDATE guias
       SET nombre = $1, titulo = $2, foto = $3, descripcion = $4,
           experiencia_anos = $5, especialidades = $6, idiomas = $7
       WHERE id = $8 RETURNING *`,
      [nuevoNombre, nuevoTitulo, nuevaFoto, nuevaDesc, nuevaExp, nuevasEsp, nuevosIdiomas, id]
    );

    return res.status(200).json({
      mensaje: 'Guía turístico actualizado exitosamente',
      guia: formatearGuia(actualizados[0], [], [])
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/guias/:id - Eliminar un guía (solo admin)
const eliminarGuia = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { rows: existentes } = await db.query('SELECT id FROM guias WHERE id = $1', [id]);
    if (existentes.length === 0) {
      return res.status(404).json({ error: 'Guía turístico no encontrado' });
    }

    const { rows: toursAsociados } = await db.query(
      'SELECT COUNT(*)::int AS total FROM tours WHERE guia_id = $1',
      [id]
    );
    const { rows: resenasAsociadas } = await db.query(
      'SELECT COUNT(*)::int AS total FROM resenas WHERE guia_id = $1',
      [id]
    );

    if (toursAsociados[0].total > 0 || resenasAsociadas[0].total > 0) {
      return res.status(409).json({
        error: 'No se puede eliminar el guía porque tiene tours o reseñas asociadas'
      });
    }

    await db.query('DELETE FROM guias WHERE id = $1', [id]);

    return res.status(200).json({
      mensaje: 'Guía turístico eliminado correctamente'
    });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(409).json({
        error: 'No se puede eliminar el guía porque tiene registros asociados'
      });
    }
    next(error);
  }
};

module.exports = {
  listarGuias,
  obtenerGuiaPorId,
  crearGuia,
  actualizarGuia,
  eliminarGuia
};
