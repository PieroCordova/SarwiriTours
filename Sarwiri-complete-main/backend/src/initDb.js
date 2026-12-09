// src/initDb.js - Script para inicializar la base de datos PostgreSQL y cargar schema.sql
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const fs = require('fs');
const pool = require('./config/db');

async function inicializarBD() {
  console.log('Iniciando carga de la base de datos PostgreSQL (Supabase)...');

  const sqlPath = path.join(__dirname, '..', 'sql', 'schema.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('¡Base de datos PostgreSQL y tablas inicializadas con éxito!');
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }
    console.error('Error al inicializar la base de datos:', error.message || error.code || error);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
}

/**
 * Verifica al arrancar el servidor si las tablas ya existen; si la BD está vacía, las crea automáticamente.
 */
async function asegurarTablasInicializadas() {
  try {
    const { rows } = await pool.query("SELECT to_regclass('public.tours') AS tabla");
    if (!rows[0]?.tabla) {
      console.log('Base de datos vacía detectada. Ejecutando inicialización automática...');
      await inicializarBD();
    } else {
      console.log('Conexión exitosa a la base de datos PostgreSQL');
    }
  } catch (error) {
    console.error('Error al verificar PostgreSQL:', error.message || error.code || error);
    console.log('Verifique DATABASE_URL en .env o variables de entorno.');
  }
}

if (require.main === module) {
  inicializarBD()
    .then(() => pool.end())
    .catch(async () => {
      await pool.end().catch(() => {});
      process.exit(1);
    });
}

module.exports = inicializarBD;
module.exports.asegurarTablasInicializadas = asegurarTablasInicializadas;
