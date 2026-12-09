// src/routes/guias.js
const express = require('express');
const router = express.Router();
const guiasController = require('../controllers/guiasController');
const resenasController = require('../controllers/resenasController');
const { verificarToken, soloAdmin } = require('../middlewares/auth');

router.get('/', guiasController.listarGuias);
router.get('/:id', guiasController.obtenerGuiaPorId);
router.post('/:id/resenas', verificarToken, resenasController.crearResenaGuia);

// Rutas de administración (requieren rol admin)
router.post('/', verificarToken, soloAdmin, guiasController.crearGuia);
router.put('/:id', verificarToken, soloAdmin, guiasController.actualizarGuia);
router.delete('/:id', verificarToken, soloAdmin, guiasController.eliminarGuia);

module.exports = router;
