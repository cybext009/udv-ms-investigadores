-- =========================================================================
-- Script de inicialización de base de datos
-- Microservicio de Investigadores - Universidad da Vinci de Guatemala
-- =========================================================================

-- =========================================================================
-- TABLAS DE CATÁLOGO (Geografía)
-- =========================================================================

CREATE TABLE IF NOT EXISTS departamento (
    id_departamento     SERIAL PRIMARY KEY,
    nombre_departamento VARCHAR(100) NOT NULL UNIQUE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS municipio (
    id_municipio     SERIAL PRIMARY KEY,
    nombre_municipio VARCHAR(100) NOT NULL,
    id_departamento  INT NOT NULL REFERENCES departamento(id_departamento) ON DELETE RESTRICT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(nombre_municipio, id_departamento)
);

CREATE TABLE IF NOT EXISTS area_cientifica (
    id_area_cientifica SERIAL PRIMARY KEY,
    nombre_area        VARCHAR(150) NOT NULL UNIQUE,
    descripcion        TEXT,
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- FACULTAD (catálogo de referencia para investigadores)
-- =========================================================================

CREATE TABLE IF NOT EXISTS facultad (
    id_facultad     SERIAL PRIMARY KEY,
    nombre_facultad VARCHAR(200) NOT NULL UNIQUE,
    siglas_facultad VARCHAR(20)  NOT NULL UNIQUE,
    nombre_decano   VARCHAR(200) NOT NULL,
    telefono        VARCHAR(15),
    correo_electronico VARCHAR(150),
    activo          BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- INVESTIGADOR (tabla principal)
-- =========================================================================

CREATE TABLE IF NOT EXISTS investigador (
    id_investigador     SERIAL PRIMARY KEY,
    nombres             VARCHAR(100) NOT NULL,
    apellidos           VARCHAR(100) NOT NULL,
    telefono            VARCHAR(15),
    celular             VARCHAR(15),
    correo_electronico  VARCHAR(150) NOT NULL UNIQUE,
    direccion_domicilio TEXT,
    id_municipio        INT REFERENCES municipio(id_municipio) ON DELETE SET NULL,
    fecha_nacimiento    DATE NOT NULL,
    numero_cui          VARCHAR(20) NOT NULL UNIQUE,
    numero_pasaporte    VARCHAR(20) UNIQUE,
    tipo_rol            VARCHAR(20) NOT NULL CHECK (tipo_rol IN ('estudiante', 'investigador', 'docente')),
    id_area_cientifica  INT REFERENCES area_cientifica(id_area_cientifica) ON DELETE SET NULL,
    activo              BOOLEAN DEFAULT TRUE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- TÍTULOS ACADÉMICOS (relación 1:N con investigador)
-- Un investigador puede tener múltiples títulos del mismo o distinto nivel.
-- =========================================================================

CREATE TABLE IF NOT EXISTS titulo_academico (
    id_titulo       SERIAL PRIMARY KEY,
    id_investigador INT NOT NULL REFERENCES investigador(id_investigador) ON DELETE CASCADE,
    nivel           VARCHAR(20) NOT NULL CHECK (nivel IN ('licenciatura', 'maestria', 'doctorado')),
    nombre_titulo   VARCHAR(250) NOT NULL,
    institucion     VARCHAR(200),
    anio_obtencion  INT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================================
-- RELACIÓN INVESTIGADOR <-> FACULTAD (N:M)
-- Un investigador puede pertenecer a una o más facultades.
-- =========================================================================

CREATE TABLE IF NOT EXISTS investigador_facultad (
    id_investigador_facultad SERIAL PRIMARY KEY,
    id_investigador          INT NOT NULL REFERENCES investigador(id_investigador) ON DELETE CASCADE,
    id_facultad              INT NOT NULL REFERENCES facultad(id_facultad) ON DELETE CASCADE,
    fecha_asignacion         DATE DEFAULT CURRENT_DATE,
    UNIQUE(id_investigador, id_facultad)
);

-- =========================================================================
-- ÍNDICES PARA PERFORMANCE
-- =========================================================================

CREATE INDEX IF NOT EXISTS idx_investigador_cui    ON investigador(numero_cui);
CREATE INDEX IF NOT EXISTS idx_investigador_correo ON investigador(correo_electronico);
CREATE INDEX IF NOT EXISTS idx_investigador_rol    ON investigador(tipo_rol);
CREATE INDEX IF NOT EXISTS idx_titulo_investigador ON titulo_academico(id_investigador);
CREATE INDEX IF NOT EXISTS idx_if_investigador     ON investigador_facultad(id_investigador);

-- =========================================================================
-- DATOS INICIALES DE CATÁLOGO
-- =========================================================================

-- Departamentos de Guatemala
INSERT INTO departamento (nombre_departamento) VALUES
    ('Guatemala'),       ('Sacatepequez'),    ('Chimaltenango'),
    ('Escuintla'),       ('Santa Rosa'),      ('Solola'),
    ('Totonicapan'),     ('Quetzaltenango'),  ('Suchitepequez'),
    ('Retalhuleu'),      ('San Marcos'),      ('Huehuetenango'),
    ('El Quiche'),       ('Baja Verapaz'),    ('Alta Verapaz'),
    ('El Peten'),        ('Izabal'),          ('Zacapa'),
    ('Chiquimula'),      ('Jalapa'),          ('Jutiapa'),
    ('El Progreso')
ON CONFLICT DO NOTHING;

-- Municipios principales
INSERT INTO municipio (nombre_municipio, id_departamento) VALUES
    ('Guatemala', 1),          ('Mixco', 1),
    ('Villa Nueva', 1),        ('San Miguel Petapa', 1),
    ('Antigua Guatemala', 2),  ('Chimaltenango', 3),
    ('Escuintla', 4),          ('Quetzaltenango', 8),
    ('Coban', 15),             ('Flores', 16)
ON CONFLICT DO NOTHING;

-- Áreas científicas
INSERT INTO area_cientifica (nombre_area, descripcion) VALUES
    ('Ciencias de la Computacion', 'Estudio de algoritmos, software y sistemas computacionales'),
    ('Ingenieria de Software',     'Desarrollo y mantenimiento de software a gran escala'),
    ('Ciberseguridad',             'Proteccion de sistemas, redes y datos'),
    ('Inteligencia Artificial',    'Machine Learning, Deep Learning y sistemas inteligentes'),
    ('Medicina',                   'Ciencias de la salud humana'),
    ('Biologia',                   'Estudio de los seres vivos'),
    ('Matematicas',                'Ciencias formales y aplicadas'),
    ('Fisica',                     'Estudio de la materia y la energia'),
    ('Quimica',                    'Estudio de la composicion de la materia'),
    ('Administracion',             'Ciencias administrativas y gestion')
ON CONFLICT DO NOTHING;

-- Facultades (catálogo de referencia)
INSERT INTO facultad (nombre_facultad, siglas_facultad, nombre_decano, telefono, correo_electronico) VALUES
    ('Facultad de Ingenieria, Industria y Tecnologia', 'FIIT', 'Ing. Juan Perez',     '22345678', 'decano.fiit@udv.edu.gt'),
    ('Facultad de Ciencias de la Salud',               'FCS',  'Dra. Maria Lopez',    '22345679', 'decano.fcs@udv.edu.gt'),
    ('Facultad de Ciencias Economicas',                'FCE',  'Lic. Carlos Morales', '22345680', 'decano.fce@udv.edu.gt')
ON CONFLICT DO NOTHING;

-- =========================================================================
-- TRIGGER PARA ACTUALIZAR updated_at AUTOMÁTICAMENTE
-- =========================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_investigador_updated_at ON investigador;
CREATE TRIGGER update_investigador_updated_at
    BEFORE UPDATE ON investigador
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
