// src/server.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const app = require('./app');
const { asegurarTablasInicializadas } = require('./initDb');

const PUERTO = process.env.PORT || 3000;

async function iniciarServidor() {
  await asegurarTablasInicializadas();
  app.listen(PUERTO, '0.0.0.0', () => {
    console.log('Sarwiri Tours API y Web escuchando en puerto ' + PUERTO);
  });
}

if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') {
  iniciarServidor();
}

module.exports = app;
