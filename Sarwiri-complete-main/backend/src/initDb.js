// src/initDb.js - Script para inicializar la base de datos y cargar schema.sql
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const fs = require('fs');
const mysql = require('mysql2/promise');
const db = require('./config/db');

function prepararSqlSinCabeceraBD(sqlRaw) {
  return sqlRaw
    .replace(/CREATE\s+DATABASE\s+IF\s+NOT\s+EXISTS[^;]*;/gi, '')
    .replace(/USE\s+[`a-zA-Z0-9_]+;/gi, '');
}

async function inicializarBD() {
  console.log('Iniciando carga de la base de datos MySQL...');

  const configConBD = db.obtenerConfiguracionDB(true);
  const { databaseName, ...connOptions } = configConBD;

  const sqlPath = path.join(__dirname, '..', 'sql', 'schema.sql');
  const sqlSinCabecera = prepararSqlSinCabeceraBD(fs.readFileSync(sqlPath, 'utf8'));

  let connection;
  try {
    try {
      // Intento directo (funciona tanto en local si existe como en BD gestionadas en la nube)
      connection = await mysql.createConnection({
        ...connOptions,
        multipleStatements: true
      });
      console.log(`Conectado a MySQL en ${connOptions.host}:${connOptions.port} (BD: ${databaseName})`);
      await connection.query(sqlSinCabecera);
    } catch (err) {
      if (err.code !== 'ER_BAD_DB_ERROR') {
        throw err;
      }

      // Si la BD aún no existe en MySQL local, crearla primero
      const configSinBD = db.obtenerConfiguracionDB(false);
      const { databaseName: _dbn, ...rootOptions } = configSinBD;
      connection = await mysql.createConnection({
        ...rootOptions,
        multipleStatements: true
      });
      console.log(`Conectado al servidor MySQL en ${rootOptions.host}:${rootOptions.port}`);
      const safeName = databaseName.replace(/[^a-zA-Z0-9_]/g, '');
      await connection.query(
        `CREATE DATABASE IF NOT EXISTS \`${safeName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE \`${safeName}\`;`
      );
      await connection.query(sqlSinCabecera);
    }

    console.log(`¡Base de datos \`${databaseName}\` y tablas inicializadas con éxito!`);
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error.message || error.code || error);
    if (error.errors) {
      error.errors.forEach((e) => console.error(' - Detalle:', e.code || e.message));
    }
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

/**
 * Verifica al arrancar el servidor si las tablas ya existen; si la BD está vacía, las crea automáticamente.
 */
async function asegurarTablasInicializadas() {
  try {
    const [tablas] = await db.query("SHOW TABLES LIKE 'tours'");
    if (tablas.length === 0) {
      console.log('Base de datos vacía detectada. Ejecutando inicialización automática...');
      await inicializarBD();
    } else {
      console.log('Conexión exitosa a la base de datos MySQL (' + db.obtenerConfiguracionDB(true).databaseName + ')');
    }
  } catch (error) {
    if (error.code === 'ER_BAD_DB_ERROR') {
      await inicializarBD();
      return;
    }
    console.error('Error al verificar MySQL:', error.message || error.code || error);
    console.log('Verifique las credenciales en .env o variables de entorno y que MySQL esté ejecutándose.');
  }
}

if (require.main === module) {
  inicializarBD().catch(() => process.exit(1));
}

module.exports = inicializarBD;
module.exports.asegurarTablasInicializadas = asegurarTablasInicializadas;
