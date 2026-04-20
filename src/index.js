/**
 * Punto de entrada - Microservicio de Investigadores
 * Universidad da Vinci de Guatemala
 *
 * Este microservicio gestiona el CRUD completo de investigadores
 * (estudiantes, investigadores y docentes), incluyendo sus títulos
 * académicos y la asociación con facultades.
 */
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
require('dotenv').config();

const investigadorRoutes = require('./routes/investigador.routes');
const catalogoRoutes     = require('./routes/catalogo.routes');
const db = require('./config/database');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares globales ──
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ── Healthcheck ──
app.get('/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({
            status:    'UP',
            service:   'ms-investigadores',
            database:  'connected',
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        res.status(503).json({
            status:    'DOWN',
            service:   'ms-investigadores',
            database:  'disconnected',
            error:     error.message,
            timestamp: new Date().toISOString(),
        });
    }
});

// ── Info del servicio ──
app.get('/', (req, res) => {
    res.json({
        service:     'Microservicio de Investigadores',
        version:     '1.0.0',
        description: 'CRUD de investigadores, docentes y estudiantes - UDV Guatemala',
        endpoints: {
            'GET    /health':                               'Healthcheck del servicio',
            'GET    /api/v1/investigadores':                'Listar investigadores',
            'GET    /api/v1/investigadores/:id':            'Obtener por ID',
            'POST   /api/v1/investigadores':                'Crear investigador',
            'PUT    /api/v1/investigadores/:id':            'Actualizar investigador',
            'DELETE /api/v1/investigadores/:id':            'Dar de baja investigador',
            'GET    /api/v1/catalogos/facultades':          'Listar facultades disponibles',
            'GET    /api/v1/catalogos/areas-cientificas':   'Listar áreas científicas',
            'GET    /api/v1/catalogos/departamentos':       'Listar departamentos',
            'GET    /api/v1/catalogos/municipios':          'Listar municipios',
        },
    });
});

// ── Rutas principales ──
app.use('/api/v1/investigadores', investigadorRoutes);
app.use('/api/v1/catalogos',      catalogoRoutes);

// ── Manejo de rutas no encontradas ──
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    });
});

// ── Manejo global de errores ──
app.use((err, req, res, next) => {
    console.error('[ERROR GLOBAL]', err);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error:   process.env.NODE_ENV === 'production' ? undefined : err.message,
    });
});

// ── Iniciar servidor ──
app.listen(PORT, () => {
    console.log('================================================');
    console.log(`MS Investigadores iniciado en puerto ${PORT}`);
    console.log(`Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Fecha:    ${new Date().toISOString()}`);
    console.log('================================================');
});

// ── Graceful shutdown ──
process.on('SIGTERM', async () => {
    console.log('[SIGTERM] Cerrando servidor...');
    await db.pool.end();
    process.exit(0);
});
