/**
 * Controlador de Investigadores
 * Maneja la lógica de las rutas HTTP, delegando la lógica de datos al modelo.
 */
const { validationResult } = require('express-validator');
const InvestigadorModel = require('../models/investigador.model');

class InvestigadorController {
    /**
     * GET /api/v1/investigadores
     */
    static async getAll(req, res) {
        try {
            const filters = {
                tipo_rol: req.query.tipo_rol,
                area:     req.query.area,
            };
            const investigadores = await InvestigadorModel.findAll(filters);
            res.json({
                success: true,
                total:   investigadores.length,
                data:    investigadores,
            });
        } catch (error) {
            console.error('[getAll] Error:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener investigadores',
                error:   error.message,
            });
        }
    }

    /**
     * GET /api/v1/investigadores/:id
     */
    static async getById(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID debe ser un número entero válido',
                });
            }

            const investigador = await InvestigadorModel.findById(id);
            if (!investigador) {
                return res.status(404).json({
                    success: false,
                    message: `No se encontró el investigador con ID ${id}`,
                });
            }

            res.json({ success: true, data: investigador });
        } catch (error) {
            console.error('[getById] Error:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener el investigador',
                error:   error.message,
            });
        }
    }

    /**
     * POST /api/v1/investigadores
     */
    static async create(req, res) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos de entrada inválidos',
                errors:  errors.array(),
            });
        }

        try {
            // Verificar unicidad de CUI y correo
            const existe = await InvestigadorModel.existsCuiOrEmail(
                req.body.numero_cui,
                req.body.correo_electronico
            );
            if (existe) {
                return res.status(409).json({
                    success: false,
                    message: 'Ya existe un investigador con ese CUI o correo electrónico',
                });
            }

            const nuevo = await InvestigadorModel.create(req.body);
            res.status(201).json({
                success: true,
                message: 'Investigador creado exitosamente',
                data:    nuevo,
            });
        } catch (error) {
            console.error('[create] Error:', error);

            if (error.code === '23505') {
                return res.status(409).json({
                    success: false,
                    message: 'Violación de restricción única',
                    detail:  error.detail,
                });
            }
            if (error.code === '23503') {
                return res.status(400).json({
                    success: false,
                    message: 'Referencia inválida (municipio, facultad o área científica no existe)',
                    detail:  error.detail,
                });
            }

            res.status(500).json({
                success: false,
                message: 'Error al crear el investigador',
                error:   error.message,
            });
        }
    }

    /**
     * PUT /api/v1/investigadores/:id
     */
    static async update(req, res) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Datos de entrada inválidos',
                errors:  errors.array(),
            });
        }

        try {
            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID debe ser un número entero válido',
                });
            }

            // Validar que el investigador exista
            const existente = await InvestigadorModel.findById(id);
            if (!existente) {
                return res.status(404).json({
                    success: false,
                    message: `No se encontró el investigador con ID ${id}`,
                });
            }

            // Si viene CUI o correo, verificar unicidad
            if (req.body.numero_cui || req.body.correo_electronico) {
                const existe = await InvestigadorModel.existsCuiOrEmail(
                    req.body.numero_cui || existente.numero_cui,
                    req.body.correo_electronico || existente.correo_electronico,
                    id
                );
                if (existe) {
                    return res.status(409).json({
                        success: false,
                        message: 'Ya existe otro investigador con ese CUI o correo electrónico',
                    });
                }
            }

            const actualizado = await InvestigadorModel.update(id, req.body);
            res.json({
                success: true,
                message: 'Investigador actualizado exitosamente',
                data:    actualizado,
            });
        } catch (error) {
            console.error('[update] Error:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar el investigador',
                error:   error.message,
            });
        }
    }

    /**
     * DELETE /api/v1/investigadores/:id  (baja lógica)
     */
    static async delete(req, res) {
        try {
            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID debe ser un número entero válido',
                });
            }

            const eliminado = await InvestigadorModel.softDelete(id);
            if (!eliminado) {
                return res.status(404).json({
                    success: false,
                    message: `No se encontró el investigador con ID ${id}`,
                });
            }

            res.json({
                success: true,
                message: `Investigador con ID ${id} dado de baja exitosamente`,
            });
        } catch (error) {
            console.error('[delete] Error:', error);
            res.status(500).json({
                success: false,
                message: 'Error al dar de baja el investigador',
                error:   error.message,
            });
        }
    }
}

module.exports = InvestigadorController;
