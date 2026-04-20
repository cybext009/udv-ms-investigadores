/**
 * Modelo Investigador
 * Encapsula todas las operaciones de base de datos relacionadas con investigadores.
 */
const db = require('../config/database');

class InvestigadorModel {
    /**
     * Obtiene todos los investigadores activos con información relacionada.
     */
    static async findAll(filters = {}) {
        let sql = `
            SELECT
                i.id_investigador,
                i.nombres,
                i.apellidos,
                i.telefono,
                i.celular,
                i.correo_electronico,
                i.direccion_domicilio,
                i.fecha_nacimiento,
                i.numero_cui,
                i.numero_pasaporte,
                i.tipo_rol,
                i.activo,
                m.nombre_municipio,
                d.nombre_departamento,
                ac.nombre_area AS area_cientifica,
                i.created_at,
                i.updated_at
            FROM investigador i
            LEFT JOIN municipio m         ON i.id_municipio = m.id_municipio
            LEFT JOIN departamento d      ON m.id_departamento = d.id_departamento
            LEFT JOIN area_cientifica ac  ON i.id_area_cientifica = ac.id_area_cientifica
            WHERE i.activo = true
        `;
        const params = [];

        if (filters.tipo_rol) {
            params.push(filters.tipo_rol);
            sql += ` AND i.tipo_rol = $${params.length}`;
        }
        if (filters.area) {
            params.push(`%${filters.area}%`);
            sql += ` AND ac.nombre_area ILIKE $${params.length}`;
        }

        sql += ' ORDER BY i.apellidos, i.nombres';

        const result = await db.query(sql, params);
        return result.rows;
    }

    /**
     * Obtiene un investigador por ID con sus títulos y facultades.
     */
    static async findById(id) {
        const investigadorSql = `
            SELECT
                i.*,
                m.nombre_municipio,
                d.nombre_departamento,
                ac.nombre_area AS area_cientifica
            FROM investigador i
            LEFT JOIN municipio m         ON i.id_municipio = m.id_municipio
            LEFT JOIN departamento d      ON m.id_departamento = d.id_departamento
            LEFT JOIN area_cientifica ac  ON i.id_area_cientifica = ac.id_area_cientifica
            WHERE i.id_investigador = $1
        `;
        const investigador = await db.query(investigadorSql, [id]);
        if (investigador.rows.length === 0) return null;

        const titulosSql = `
            SELECT id_titulo, nivel, nombre_titulo, institucion, anio_obtencion
            FROM titulo_academico
            WHERE id_investigador = $1
            ORDER BY anio_obtencion DESC
        `;
        const titulos = await db.query(titulosSql, [id]);

        const facultadesSql = `
            SELECT f.id_facultad, f.nombre_facultad, f.siglas_facultad, if.fecha_asignacion
            FROM investigador_facultad if
            JOIN facultad f ON if.id_facultad = f.id_facultad
            WHERE if.id_investigador = $1
        `;
        const facultades = await db.query(facultadesSql, [id]);

        return {
            ...investigador.rows[0],
            titulos: titulos.rows,
            facultades: facultades.rows,
        };
    }

    /**
     * Crea un nuevo investigador con transacción para manejar títulos y facultades.
     */
    static async create(data) {
        const client = await db.getClient();
        try {
            await client.query('BEGIN');

            const insertSql = `
                INSERT INTO investigador (
                    nombres, apellidos, telefono, celular, correo_electronico,
                    direccion_domicilio, id_municipio, fecha_nacimiento,
                    numero_cui, numero_pasaporte, tipo_rol, id_area_cientifica
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                RETURNING *
            `;
            const values = [
                data.nombres,
                data.apellidos,
                data.telefono || null,
                data.celular || null,
                data.correo_electronico,
                data.direccion_domicilio || null,
                data.id_municipio || null,
                data.fecha_nacimiento,
                data.numero_cui,
                data.numero_pasaporte || null,
                data.tipo_rol,
                data.id_area_cientifica || null,
            ];
            const result = await client.query(insertSql, values);
            const investigador = result.rows[0];

            // Insertar títulos si vienen
            if (Array.isArray(data.titulos) && data.titulos.length > 0) {
                for (const titulo of data.titulos) {
                    await client.query(
                        `INSERT INTO titulo_academico
                         (id_investigador, nivel, nombre_titulo, institucion, anio_obtencion)
                         VALUES ($1, $2, $3, $4, $5)`,
                        [
                            investigador.id_investigador,
                            titulo.nivel,
                            titulo.nombre_titulo,
                            titulo.institucion || null,
                            titulo.anio_obtencion || null,
                        ]
                    );
                }
            }

            // Asignar facultades si vienen
            if (Array.isArray(data.facultades) && data.facultades.length > 0) {
                for (const id_facultad of data.facultades) {
                    await client.query(
                        `INSERT INTO investigador_facultad (id_investigador, id_facultad)
                         VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                        [investigador.id_investigador, id_facultad]
                    );
                }
            }

            await client.query('COMMIT');
            return this.findById(investigador.id_investigador);
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    /**
     * Actualiza un investigador existente.
     */
    static async update(id, data) {
        const campos = [];
        const values = [];
        let idx = 1;

        const editables = [
            'nombres', 'apellidos', 'telefono', 'celular', 'correo_electronico',
            'direccion_domicilio', 'id_municipio', 'fecha_nacimiento',
            'numero_cui', 'numero_pasaporte', 'tipo_rol', 'id_area_cientifica',
        ];

        for (const campo of editables) {
            if (data[campo] !== undefined) {
                campos.push(`${campo} = $${idx}`);
                values.push(data[campo]);
                idx++;
            }
        }

        if (campos.length === 0) {
            return this.findById(id);
        }

        values.push(id);
        const sql = `
            UPDATE investigador
            SET ${campos.join(', ')}
            WHERE id_investigador = $${idx}
            RETURNING id_investigador
        `;
        const result = await db.query(sql, values);
        if (result.rows.length === 0) return null;
        return this.findById(id);
    }

    /**
     * Baja lógica: marca activo = false.
     */
    static async softDelete(id) {
        const result = await db.query(
            'UPDATE investigador SET activo = false WHERE id_investigador = $1 RETURNING id_investigador',
            [id]
        );
        return result.rows.length > 0;
    }

    /**
     * Verifica si ya existe un CUI o correo (para validaciones únicas).
     */
    static async existsCuiOrEmail(cui, email, excludeId = null) {
        let sql = 'SELECT id_investigador FROM investigador WHERE (numero_cui = $1 OR correo_electronico = $2)';
        const params = [cui, email];
        if (excludeId) {
            params.push(excludeId);
            sql += ' AND id_investigador != $3';
        }
        const result = await db.query(sql, params);
        return result.rows.length > 0;
    }
}

module.exports = InvestigadorModel;
