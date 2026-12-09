// src/config/db.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mysql = require('mysql2/promise');

/**
 * Construye la configuración de conexión MySQL compatible con entorno local y nube
 * (Render, Railway, Aiven, TiDB Cloud, Clever Cloud, etc.).
 */
function obtenerConfiguracionDB(incluirBaseDatos = true) {
  const connectionUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
  const usarSsl =
    String(process.env.DB_SSL || '').toLowerCase() === 'true' ||
    (connectionUrl && /ssl(-mode)?=(true|required|verify)/i.test(connectionUrl));

  const sslOption = usarSsl ? { rejectUnauthorized: false } : undefined;

  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    const dbNombre = parsed.pathname.replace(/^\//, '') || process.env.DB_NAME || 'sarwiri_tours';
    return {
      host: parsed.hostname,
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      ...(incluirBaseDatos ? { database: dbNombre } : {}),
      ...(sslOption ? { ssl: sslOption } : {}),
      databaseName: dbNombre
    };
  }

  const dbNombre = process.env.DB_NAME || process.env.MYSQLDATABASE || 'sarwiri_tours';

  return {
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
    password:
      process.env.DB_PASSWORD !== undefined
        ? process.env.DB_PASSWORD
        : process.env.MYSQLPASSWORD || '',
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
    ...(incluirBaseDatos ? { database: dbNombre } : {}),
    ...(sslOption ? { ssl: sslOption } : {}),
    databaseName: dbNombre
  };
}

const config = obtenerConfiguracionDB(true);
const { databaseName: _ignored, ...poolOptions } = config;

const pool = mysql.createPool({
  ...poolOptions,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.obtenerConfiguracionDB = obtenerConfiguracionDB;

module.exports = pool;
