// src/app.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./config/db');

const app = express();

const origenesPermitidos = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((u) => u.trim().replace(/\/+$/, ''))
    : [])
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const origenLimpio = origin.replace(/\/+$/, '');
      if (origenesPermitidos.includes(origenLimpio)) {
        return callback(null, true);
      }
      return callback(new Error('Origen no permitido por CORS'));
    },
    credentials: true
  })
);
app.use(express.json());

// Servir imágenes locales desde /img
app.use('/img', express.static(path.join(__dirname, '../../img')));

// Healthcheck para monitoreo en la nube (Render, Railway, etc.)
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.status(200).json({ ok: true, database: 'connected' });
  } catch (err) {
    res.status(503).json({ ok: false, database: 'disconnected', error: err.message || err.code });
  }
});

// Rutas de la API REST
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tours', require('./routes/tours'));
app.use('/api/reservas', require('./routes/reservas'));
app.use('/api/guias', require('./routes/guias'));
app.use('/api/favoritos', require('./routes/favoritos'));
app.use('/api/resenas', require('./routes/resenas'));
app.use('/api/usuarios', require('./routes/usuarios'));

// Manejo de rutas API no encontradas
app.use('/api/*', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Servir Frontend React compilado (Entrega 3) si existe, o archivos estáticos raíz
const frontendDist = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(path.join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
} else {
  app.use(express.static(path.join(__dirname, '../../')));
}

// Middleware central de errores
app.use(require('./middlewares/errores'));

module.exports = app;
