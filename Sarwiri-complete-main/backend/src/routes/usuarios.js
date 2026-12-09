// src/routes/usuarios.js
const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { verificarToken, soloAdmin } = require('../middlewares/auth');

router.use(verificarToken, soloAdmin);

router.get('/', usuariosController.listarUsuarios);
router.patch('/:id/rol', usuariosController.actualizarRolUsuario);

module.exports = router;
