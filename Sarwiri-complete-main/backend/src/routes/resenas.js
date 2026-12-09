// src/routes/resenas.js
const express = require('express');
const router = express.Router();
const resenasController = require('../controllers/resenasController');
const { verificarToken, soloAdmin } = require('../middlewares/auth');

router.use(verificarToken, soloAdmin);

router.get('/', resenasController.listarTodasResenas);
router.delete('/:id', resenasController.eliminarResena);

module.exports = router;
