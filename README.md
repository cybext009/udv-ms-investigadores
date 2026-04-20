# Microservicio de Investigadores - UDV Guatemala

Microservicio encargado de dar de **alta**, **baja** y **cambios** en la información de los investigadores, docentes y estudiantes que hacen ciencia en la Universidad da Vinci de Guatemala.

## Contenido

- [Arquitectura](#arquitectura)
- [Requisitos previos](#requisitos-previos)
- [Puesta en marcha](#puesta-en-marcha)
- [Definición de servicios](#definición-de-servicios)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Variables de entorno](#variables-de-entorno)
- [Pruebas con Postman](#pruebas-con-postman)
- [Manual de usuario](#manual-de-usuario)

---

## Arquitectura

```
           ┌─────────────────────────────┐
           │     Cliente (Postman)       │
           └─────────────┬───────────────┘
                         │  HTTP/REST
                         ▼
           ┌─────────────────────────────┐
           │   MS Investigadores         │
           │   Node.js + Express         │
           │         :3001               │
           └─────────────┬───────────────┘
                         │  TCP/SQL
                         ▼
           ┌─────────────────────────────┐
           │      PostgreSQL 16          │
           │   udv_investigadores        │
           │         :5432               │
           └─────────────────────────────┘
```

El sistema está compuesto por:
- **1 microservicio** desplegado en un contenedor Docker (puerto 3001).
- **1 base de datos** PostgreSQL desplegada en otro contenedor Docker (puerto 5432).
- Ambos contenedores se comunican a través de una red Docker privada (`udv_network`).

### Stack tecnológico

- **Runtime:** Node.js 20 (Alpine)
- **Framework:** Express.js 4
- **Base de datos:** PostgreSQL 16 (Alpine)
- **Validaciones:** express-validator
- **Contenerización:** Docker + Docker Compose

### Modelo de datos

El microservicio gestiona las siguientes entidades:

| Tabla                   | Propósito                                                           |
|-------------------------|---------------------------------------------------------------------|
| `investigador`          | Tabla principal - personas que hacen ciencia                        |
| `titulo_academico`      | Títulos de cada investigador (1:N)                                  |
| `investigador_facultad` | Asociación N:M entre investigadores y facultades                    |
| `facultad`              | Catálogo de referencia (solo lectura desde este microservicio)      |
| `area_cientifica`       | Catálogo de referencia (solo lectura)                               |
| `departamento`          | Catálogo de referencia (solo lectura)                               |
| `municipio`             | Catálogo de referencia (solo lectura)                               |

> **Nota:** Las tablas de catálogo vienen precargadas en el script `database/init.sql` al inicializar la base de datos.

---

## Requisitos previos

- [Docker](https://www.docker.com/) 24+
- [Docker Compose](https://docs.docker.com/compose/) v2+
- (Opcional para pruebas) [Postman](https://www.postman.com/)

No se necesita tener Node.js ni PostgreSQL instalados localmente: todo corre dentro de contenedores.

---

## Puesta en marcha

### 1. Clonar el repositorio

```bash
git clone https://github.com/<usuario>/udv-ms-investigadores.git
cd udv-ms-investigadores
```

### 2. Levantar el stack

```bash
docker compose up -d --build
```

Este comando:
- Construye la imagen del microservicio a partir del `Dockerfile`.
- Levanta el contenedor de PostgreSQL.
- Ejecuta `database/init.sql` automáticamente (crea tablas y carga datos de catálogo).
- Inicia el microservicio conectado a la BD.

### 3. Verificar que todo esté arriba

```bash
docker compose ps
```

Deberías ver 2 contenedores en estado `running (healthy)`:
- `udv_postgres`
- `udv_ms_investigadores`

### 4. Probar el healthcheck

```bash
curl http://localhost:3001/health
```

Debe responder:
```json
{
  "status": "UP",
  "service": "ms-investigadores",
  "database": "connected"
}
```

### 5. Detener el stack

```bash
docker compose down           # detiene contenedores, mantiene la BD
docker compose down -v        # detiene y elimina todos los datos
```

---

## Definición de servicios

### Endpoints principales

| Método | Ruta                                  | Descripción                                  |
|--------|---------------------------------------|----------------------------------------------|
| GET    | `/`                                   | Info del servicio                            |
| GET    | `/health`                             | Healthcheck                                  |
| GET    | `/api/v1/investigadores`              | **Consulta** - listar todos                  |
| GET    | `/api/v1/investigadores/:id`          | **Consulta** - obtener por ID                |
| POST   | `/api/v1/investigadores`              | **Alta** - registrar nuevo investigador      |
| PUT    | `/api/v1/investigadores/:id`          | **Cambio** - actualizar información          |
| DELETE | `/api/v1/investigadores/:id`          | **Baja** - dar de baja (baja lógica)         |

### Endpoints de catálogos (solo lectura)

Estos endpoints permiten consultar los catálogos de referencia necesarios para el registro de un investigador (qué IDs de facultad, municipio o área usar).

| Método | Ruta                                      | Descripción                      |
|--------|-------------------------------------------|----------------------------------|
| GET    | `/api/v1/catalogos/facultades`            | Listar facultades disponibles    |
| GET    | `/api/v1/catalogos/areas-cientificas`     | Listar áreas científicas         |
| GET    | `/api/v1/catalogos/departamentos`         | Listar departamentos             |
| GET    | `/api/v1/catalogos/municipios`            | Listar todos los municipios      |
| GET    | `/api/v1/catalogos/municipios?departamento=1` | Municipios de un departamento |

### Filtros disponibles en listado de investigadores

- `?tipo_rol=docente` - filtrar por tipo (`estudiante`, `investigador`, `docente`)
- `?area=Ciberseguridad` - filtrar por área científica (búsqueda parcial)

### Reglas de negocio

- El `numero_cui` debe tener exactamente **13 dígitos** y ser único.
- El `correo_electronico` debe ser único y tener formato válido.
- El `tipo_rol` solo acepta: `estudiante`, `investigador`, `docente`.
- Un investigador puede tener **múltiples títulos** del mismo nivel (ej. dos maestrías).
- Un investigador puede pertenecer a **una o más facultades** (relación N:M).
- La baja es **lógica** (campo `activo = false`), no física.
- Los investigadores dados de baja no aparecen en los listados ni pueden asociarse a nuevas investigaciones.

### Ejemplos de uso

**Alta de un investigador (POST):**
```bash
curl -X POST http://localhost:3001/api/v1/investigadores \
  -H "Content-Type: application/json" \
  -d '{
    "nombres":            "Juan Carlos",
    "apellidos":          "Perez Mendez",
    "correo_electronico": "juan.perez@udv.edu.gt",
    "fecha_nacimiento":   "1990-05-10",
    "numero_cui":         "1234567890101",
    "tipo_rol":           "docente",
    "id_municipio":       1,
    "id_area_cientifica": 1,
    "facultades":         [1],
    "titulos": [
      {"nivel": "maestria", "nombre_titulo": "MSc en Sistemas", "anio_obtencion": 2015}
    ]
  }'
```

**Consulta por ID (GET):**
```bash
curl http://localhost:3001/api/v1/investigadores/1
```

**Cambio de datos (PUT):**
```bash
curl -X PUT http://localhost:3001/api/v1/investigadores/1 \
  -H "Content-Type: application/json" \
  -d '{"telefono": "22998877", "direccion_domicilio": "Zona 14"}'
```

**Baja lógica (DELETE):**
```bash
curl -X DELETE http://localhost:3001/api/v1/investigadores/1
```

### Códigos de respuesta HTTP

| Código | Significado                                           |
|--------|-------------------------------------------------------|
| 200    | OK - Operación exitosa                                |
| 201    | Created - Recurso creado                              |
| 400    | Bad Request - Datos inválidos o faltantes             |
| 404    | Not Found - Investigador no encontrado                |
| 409    | Conflict - CUI o correo ya existe                     |
| 500    | Internal Server Error - Error del servidor            |
| 503    | Service Unavailable - BD desconectada                 |

### Formato uniforme de respuestas

**Éxito:**
```json
{
  "success": true,
  "message": "Investigador creado exitosamente",
  "data":    { "id_investigador": 1, "nombres": "..." }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Datos de entrada inválidos",
  "errors":  [
    { "msg": "El CUI debe tener exactamente 13 dígitos", "path": "numero_cui" }
  ]
}
```

---

## Estructura del repositorio

```
udv-ms-investigadores/
├── database/
│   └── init.sql                              # Script de inicialización de BD
├── src/
│   ├── config/
│   │   └── database.js                       # Pool de conexión a PostgreSQL
│   ├── models/
│   │   ├── investigador.model.js             # Acceso a datos de investigadores
│   │   └── catalogo.model.js                 # Acceso a catálogos
│   ├── controllers/
│   │   ├── investigador.controller.js        # Lógica HTTP de investigadores
│   │   └── catalogo.controller.js            # Lógica HTTP de catálogos
│   ├── routes/
│   │   ├── investigador.routes.js            # Rutas + validaciones
│   │   └── catalogo.routes.js                # Rutas de catálogos
│   └── index.js                              # Bootstrap del servicio
├── postman/
│   └── MS_Investigadores.postman_collection.json
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── package.json
├── .gitignore
├── README.md                                 # Este archivo
└── MANUAL_USUARIO.md                         # Manual para usuario final
```

---

## Variables de entorno

El microservicio soporta las siguientes variables (configuradas en `docker-compose.yml`):

| Variable       | Valor por defecto        | Descripción                   |
|----------------|--------------------------|-------------------------------|
| `NODE_ENV`     | `development`            | Ambiente de ejecución         |
| `PORT`         | `3001`                   | Puerto del servicio           |
| `DB_HOST`      | `postgres`               | Host de la BD                 |
| `DB_PORT`      | `5432`                   | Puerto de la BD               |
| `DB_NAME`      | `udv_investigadores`     | Nombre de la BD               |
| `DB_USER`      | `udv_admin`              | Usuario de la BD              |
| `DB_PASSWORD`  | `udv_secure_2026`        | Contraseña de la BD           |

> **Nota de seguridad:** En un ambiente productivo real, estas credenciales deben moverse a un gestor de secretos y no versionarse en Git.

---

## Pruebas con Postman

En la carpeta `postman/` se incluye una colección lista para importar con **23 escenarios de prueba**, agrupados en 6 carpetas:

- **00 - Servicio** (2 requests): healthcheck e info del servicio.
- **01 - Catalogos (consulta)** (5 requests): consulta de facultades, áreas, departamentos y municipios.
- **02 - Investigadores - ALTA** (6 requests): alta exitosa (docente, estudiante, investigador con PhD) + errores (CUI duplicado, CUI inválido, datos faltantes).
- **03 - Investigadores - CONSULTA** (6 requests): listar todos, filtrar por rol/área, consultar por ID, error 404.
- **04 - Investigadores - CAMBIOS** (4 requests): actualizaciones parciales + error 404.
- **05 - Investigadores - BAJA** (3 requests): baja lógica + verificación + error 404.

**Importar:**
1. Abrir Postman → Import → File → seleccionar `postman/MS_Investigadores.postman_collection.json`.
2. La variable `{{base_url}}` ya viene configurada para apuntar a `http://localhost:3001`.

---

## Manual de usuario

Para instrucciones detalladas dirigidas a usuarios sin experiencia técnica, ver el archivo [`MANUAL_USUARIO.md`](./MANUAL_USUARIO.md).

---

## Autor

- **Proyecto académico** - Curso de Arquitectura Multiplataforma
- **Universidad da Vinci de Guatemala**
- **Año 2026**

## Licencia

MIT
