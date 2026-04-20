/**
 * Controlador de Catálogos
 * Expone endpoints de consulta de tablas de referencia.
 */
const CatalogoModel = require('../models/catalogo.model');

class CatalogoController {
    static async getFacultades(req, res) {
        try {
            const facultades = await CatalogoModel.getFacultades();
            res.json({ success: true, total: facultades.length, data: facultades });
        } catch (error) {
            console.error('[getFacultades] Error:', error);
            res.status(500).json({ success: false, message: 'Error al obtener facultades', error: error.message });
        }
    }

    static async getAreasCientificas(req, res) {
        try {
            const areas = await CatalogoModel.getAreasCientificas();
            res.json({ success: true, total: areas.length, data: areas });
        } catch (error) {
            console.error('[getAreasCientificas] Error:', error);
            res.status(500).json({ success: false, message: 'Error al obtener áreas científicas', error: error.message });
        }
    }

    static async getDepartamentos(req, res) {
        try {
            const departamentos = await CatalogoModel.getDepartamentos();
            res.json({ success: true, total: departamentos.length, data: departamentos });
        } catch (error) {
            console.error('[getDepartamentos] Error:', error);
            res.status(500).json({ success: false, message: 'Error al obtener departamentos', error: error.message });
        }
    }

    static async getMunicipios(req, res) {
        try {
            const idDepartamento = req.query.departamento ? parseInt(req.query.departamento, 10) : null;
            const municipios = await CatalogoModel.getMunicipios(idDepartamento);
            res.json({ success: true, total: municipios.length, data: municipios });
        } catch (error) {
            console.error('[getMunicipios] Error:', error);
            res.status(500).json({ success: false, message: 'Error al obtener municipios', error: error.message });
        }
    }
}

module.exports = CatalogoController;
