/**
 * Rutas del microservicio de Investigadores
 * Define endpoints REST con validaciones de entrada.
 */
const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/investigador.controller');

const router = express.Router();

// ── Validaciones reutilizables ──
const createValidations = [
    body('nombres')
        .trim().notEmpty().withMessage('Los nombres son obligatorios')
        .isLength({ max: 100 }).withMessage('Máximo 100 caracteres'),
    body('apellidos')
        .trim().notEmpty().withMessage('Los apellidos son obligatorios')
        .isLength({ max: 100 }).withMessage('Máximo 100 caracteres'),
    body('correo_electronico')
        .trim().notEmpty().withMessage('El correo es obligatorio')
        .isEmail().withMessage('Formato de correo inválido'),
    body('numero_cui')
        .trim().notEmpty().withMessage('El CUI es obligatorio')
        .matches(/^\d{13}$/).withMessage('El CUI debe tener exactamente 13 dígitos'),
    body('fecha_nacimiento')
        .notEmpty().withMessage('La fecha de nacimiento es obligatoria')
        .isISO8601().withMessage('Formato de fecha inválido (YYYY-MM-DD)'),
    body('tipo_rol')
        .notEmpty().withMessage('El tipo de rol es obligatorio')
        .isIn(['estudiante', 'investigador', 'docente'])
        .withMessage('tipo_rol debe ser: estudiante, investigador o docente'),
    body('telefono').optional({ nullable: true }).matches(/^\d{8,15}$/).withMessage('Teléfono inválido'),
    body('celular').optional({ nullable: true }).matches(/^\d{8,15}$/).withMessage('Celular inválido'),
    body('titulos').optional().isArray().withMessage('titulos debe ser un arreglo'),
    body('titulos.*.nivel').optional().isIn(['licenciatura', 'maestria', 'doctorado']),
    body('facultades').optional().isArray().withMessage('facultades debe ser un arreglo de IDs'),
];

const updateValidations = [
    body('correo_electronico').optional().isEmail().withMessage('Formato de correo inválido'),
    body('numero_cui').optional().matches(/^\d{13}$/).withMessage('El CUI debe tener exactamente 13 dígitos'),
    body('fecha_nacimiento').optional().isISO8601().withMessage('Formato de fecha inválido'),
    body('tipo_rol').optional().isIn(['estudiante', 'investigador', 'docente']),
    body('telefono').optional({ nullable: true }).matches(/^\d{8,15}$/),
    body('celular').optional({ nullable: true }).matches(/^\d{8,15}$/),
];

// ── Rutas ──
router.get('/',       controller.getAll);
router.get('/:id',    controller.getById);
router.post('/',      createValidations, controller.create);
router.put('/:id',    updateValidations, controller.update);
router.delete('/:id', controller.delete);

module.exports = router;
