/**
 * Configuración de conexión a PostgreSQL
 * Utiliza un pool de conexiones para eficiencia.
 */
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host:     process.env.DB_HOST     || 'postgres',
    port:     process.env.DB_PORT     || 5432,
    database: process.env.DB_NAME     || 'udv_investigadores',
    user:     process.env.DB_USER     || 'udv_admin',
    password: process.env.DB_PASSWORD || 'udv_secure_2026',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
    console.log('[DB] Conectado a PostgreSQL');
});

pool.on('error', (err) => {
    console.error('[DB] Error inesperado en el pool:', err);
    process.exit(-1);
});

module.exports = {
    query: (text, params) => pool.query(text, params),
    getClient: () => pool.connect(),
    pool,
};
