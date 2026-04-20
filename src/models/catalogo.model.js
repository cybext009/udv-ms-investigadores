/**
 * Modelo de Catálogos
 * Acceso de solo lectura a tablas de referencia: facultades, municipios,
 * departamentos y áreas científicas. Útil para que el cliente sepa
 * qué IDs están disponibles al registrar investigadores.
 */
const db = require('../config/database');

class CatalogoModel {
    static async getFacultades() {
        const result = await db.query(`
            SELECT id_facultad, nombre_facultad, siglas_facultad, nombre_decano
            FROM facultad
            WHERE activo = true
            ORDER BY nombre_facultad
        `);
        return result.rows;
    }

    static async getAreasCientificas() {
        const result = await db.query(`
            SELECT id_area_cientifica, nombre_area, descripcion
            FROM area_cientifica
            ORDER BY nombre_area
        `);
        return result.rows;
    }

    static async getDepartamentos() {
        const result = await db.query(`
            SELECT id_departamento, nombre_departamento
            FROM departamento
            ORDER BY nombre_departamento
        `);
        return result.rows;
    }

    static async getMunicipios(idDepartamento = null) {
        let sql = `
            SELECT m.id_municipio, m.nombre_municipio, m.id_departamento, d.nombre_departamento
            FROM municipio m
            JOIN departamento d ON m.id_departamento = d.id_departamento
        `;
        const params = [];
        if (idDepartamento) {
            params.push(idDepartamento);
            sql += ` WHERE m.id_departamento = $1`;
        }
        sql += ` ORDER BY d.nombre_departamento, m.nombre_municipio`;
        const result = await db.query(sql, params);
        return result.rows;
    }
}

module.exports = CatalogoModel;
