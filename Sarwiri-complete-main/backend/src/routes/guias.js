// src/routes/guias.js
const express = require('express');
const router = express.Router();
const guiasController = require('../controllers/guiasController');
const resenasController = require('../controllers/resenasController');
const { verificarToken } = require('../middlewares/auth');

router.get('/', guiasController.listarGuias);
router.get('/:id', guiasController.obtenerGuiaPorId);
router.post('/:id/resenas', verificarToken, resenasController.crearResenaGuia);

module.exports = router;
