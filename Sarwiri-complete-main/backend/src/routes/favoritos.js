// src/routes/favoritos.js
const express = require('express');
const router = express.Router();
const favoritosController = require('../controllers/favoritosController');
const { verificarToken } = require('../middlewares/auth');

router.use(verificarToken);

router.get('/', favoritosController.listarFavoritos);
router.post('/', favoritosController.agregarFavorito);
router.delete('/:tourId', favoritosController.eliminarFavorito);

module.exports = router;
