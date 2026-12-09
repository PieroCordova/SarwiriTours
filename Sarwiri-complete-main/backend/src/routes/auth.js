// src/routes/auth.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarToken } = require('../middlewares/auth');

// Rutas públicas de autenticación
router.post('/registro', authController.registro);
router.post('/login', authController.login);

// Ruta protegida de perfil
router.get('/perfil', verificarToken, authController.perfil);

module.exports = router;
