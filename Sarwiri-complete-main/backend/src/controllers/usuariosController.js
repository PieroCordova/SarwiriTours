// src/controllers/usuariosController.js
const db = require('../config/db');

// GET /api/usuarios - Lista todos los usuarios registrados sin contraseñas (solo admin)
const listarUsuarios = async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT id, nombre, correo, rol, creado_en FROM usuarios ORDER BY id ASC'
    );

    return res.status(200).json(rows);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/usuarios/:id/rol - Cambia el rol de un usuario entre visitante/cliente y admin (solo admin)
const actualizarRolUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rol } = req.body;

    if (!rol) {
      return res.status(400).json({ error: 'Debe indicar el nuevo rol' });
    }

    const rolNormalizado = String(rol).trim().toLowerCase();
    // La restricción CHECK en PostgreSQL permite 'visitante' y 'admin'; aceptamos 'cliente' como alias de 'visitante'
    const rolFinal = rolNormalizado === 'cliente' ? 'visitante' : rolNormalizado;

    if (!['visitante', 'admin'].includes(rolFinal)) {
      return res.status(400).json({
        error: 'Rol inválido. Valores permitidos: visitante (o cliente) y admin'
      });
    }

    if (Number(id) === Number(req.usuario.id) && rolFinal !== 'admin') {
      return res.status(400).json({
        error: 'No puedes quitarte tu propio rol de administrador'
      });
    }

    const { rows: existentes } = await db.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [id]
    );
    if (existentes.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const { rows: actualizados } = await db.query(
      'UPDATE usuarios SET rol = $1 WHERE id = $2 RETURNING id, nombre, correo, rol, creado_en',
      [rolFinal, id]
    );

    return res.status(200).json({
      mensaje: 'Rol actualizado correctamente',
      usuario: actualizados[0]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarUsuarios,
  actualizarRolUsuario
};
