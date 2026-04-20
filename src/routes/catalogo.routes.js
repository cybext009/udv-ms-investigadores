/**
 * Rutas de Catálogos
 * Consulta de tablas de referencia para el cliente.
 */
const express = require('express');
const controller = require('../controllers/catalogo.controller');

const router = express.Router();

router.get('/facultades',        controller.getFacultades);
router.get('/areas-cientificas', controller.getAreasCientificas);
router.get('/departamentos',     controller.getDepartamentos);
router.get('/municipios',        controller.getMunicipios);

module.exports = router;
