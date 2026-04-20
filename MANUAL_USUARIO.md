# Manual de Usuario
## Microservicio de Investigadores - Universidad da Vinci de Guatemala

Bienvenido. Este manual explica paso a paso cómo usar el microservicio **sin necesidad de saber programación**. El sistema permite administrar la información de los investigadores, docentes y estudiantes que hacen ciencia en la universidad.

---

## ¿Qué hace este microservicio?

Es una "oficina digital" que gestiona el registro de personas que hacen ciencia en la universidad. Permite realizar tres acciones principales:

1. **Alta** - registrar una nueva persona en el sistema.
2. **Cambios** - actualizar la información de una persona ya registrada.
3. **Baja** - dar de baja (desactivar) a una persona.

Además permite consultar:
- La lista de personas registradas.
- El detalle completo de una persona (con sus títulos y facultades).
- Los catálogos de referencia (facultades disponibles, áreas científicas, municipios, etc.).

---

## 1. ¿Qué necesito para empezar?

### 1.1 Instalar Docker

Docker es el programa que "enciende" el sistema. Se descarga gratis desde:

👉 https://www.docker.com/products/docker-desktop/

Sigue los pasos del instalador según tu sistema operativo (Windows, Mac o Linux). Al terminar, abre **Docker Desktop** y déjalo corriendo en segundo plano.

### 1.2 Instalar Postman (opcional pero recomendado)

Postman es un "control remoto" que permite enviarle peticiones al sistema de forma visual. Se descarga gratis desde:

👉 https://www.postman.com/downloads/

---

## 2. Encender el sistema

### 2.1 Abrir la terminal

- **Windows:** busca "PowerShell" en el menú inicio.
- **Mac:** abre "Terminal" desde Aplicaciones → Utilidades.
- **Linux:** abre tu terminal habitual.

### 2.2 Ir a la carpeta del proyecto

Escribe el siguiente comando (reemplaza la ruta por la carpeta donde descargaste el proyecto):

```
cd ruta/donde/tienes/udv-ms-investigadores
```

### 2.3 Encender todo con un solo comando

Escribe:

```
docker compose up -d --build
```

La primera vez tardará unos minutos porque descarga componentes. Al terminar verás algo como:

```
✓ Container udv_postgres              Started
✓ Container udv_ms_investigadores     Started
```

¡Listo! El sistema está funcionando.

### 2.4 Verificar que todo está bien

Escribe en la terminal:

```
docker compose ps
```

Deberías ver 2 líneas con la palabra **"healthy"** o **"running"**. Si ves eso, todo está perfecto.

---

## 3. Cómo usar el sistema con Postman

### 3.1 Importar la colección de pruebas

Viene preparada una colección con todos los ejemplos listos para usar:

1. Abre **Postman**.
2. Haz clic en el botón **"Import"** (arriba a la izquierda).
3. Selecciona el archivo `postman/MS_Investigadores.postman_collection.json` que viene dentro del proyecto.
4. Verás una nueva colección llamada **"UDV - MS Investigadores"** con 6 carpetas.

### 3.2 Las 6 carpetas de pruebas

| Carpeta | Qué contiene |
|---------|---------------|
| **00 - Servicio** | Verificar que el sistema esté encendido. |
| **01 - Catalogos (consulta)** | Listar facultades, áreas, municipios disponibles. |
| **02 - Investigadores - ALTA** | Registrar nuevos investigadores. |
| **03 - Investigadores - CONSULTA** | Consultar investigadores registrados. |
| **04 - Investigadores - CAMBIOS** | Modificar datos de un investigador. |
| **05 - Investigadores - BAJA** | Dar de baja a un investigador. |

### 3.3 Tu primera prueba: verificar que el sistema responde

1. En Postman, abre la carpeta **00 - Servicio**.
2. Haz clic en **"Healthcheck"**.
3. Haz clic en el botón azul **"Send"**.
4. Abajo verás la respuesta:

```json
{
  "status": "UP",
  "service": "ms-investigadores",
  "database": "connected"
}
```

¡Felicidades! Acabas de enviar tu primera petición al sistema.

---

## 4. Casos de uso frecuentes

### 4.1 Antes de registrar: consultar los catálogos disponibles

Para registrar un investigador necesitas saber los IDs de facultades, áreas científicas y municipios disponibles. El sistema ya trae datos precargados.

1. Abre la carpeta **01 - Catalogos (consulta)**.
2. Haz clic en **"Listar facultades"** → **Send**. Verás las facultades con sus IDs.
3. Haz clic en **"Listar areas cientificas"** → **Send**. Verás las áreas disponibles.
4. Haz clic en **"Listar municipios"** → **Send**. Verás los municipios disponibles.

Anota los IDs que vas a usar. Por ejemplo:
- ID 1 = Facultad de Ingeniería, Industria y Tecnología (FIIT)
- ID 3 = Área "Ciberseguridad"
- ID 1 = Municipio Guatemala

### 4.2 Alta: registrar un nuevo investigador

1. Abre **02 - Investigadores - ALTA** → **"Alta - Docente completo con titulos"**.
2. En la pestaña **"Body"** verás un formulario con datos de ejemplo.
3. Puedes modificar los valores para poner los datos reales:
   - **Datos obligatorios:**
     - Nombres y apellidos
     - Correo electrónico (debe ser único)
     - Fecha de nacimiento (formato año-mes-día, ejemplo: `1990-05-10`)
     - Número de CUI (exactamente 13 dígitos)
     - Tipo de rol: `estudiante`, `investigador` o `docente`
   - **Datos opcionales:**
     - Teléfono, celular, dirección
     - ID del municipio de nacimiento
     - ID del área científica
     - Número de pasaporte
     - Lista de títulos académicos
     - Lista de IDs de facultades a las que pertenece
4. Haz clic en **"Send"**.
5. Si todo está bien, verás el mensaje:
   ```json
   {
     "success": true,
     "message": "Investigador creado exitosamente",
     "data": { "id_investigador": 1, ... }
   }
   ```

### 4.3 Consulta: ver todos los investigadores

1. Abre **03 - Investigadores - CONSULTA** → **"Listar todos los investigadores"**.
2. Haz clic en **"Send"**.
3. Verás un listado con el total y todos los investigadores activos.

**Filtros disponibles:**
- Solo docentes: abre **"Listar por tipo de rol: docente"**.
- Solo estudiantes: abre **"Listar por tipo de rol: estudiante"**.
- Por área científica: abre **"Listar por area cientifica"**.

### 4.4 Consulta: detalle de un investigador

1. Abre **03 - Investigadores - CONSULTA** → **"Obtener investigador por ID"**.
2. En la URL verás `/api/v1/investigadores/1`. Cambia el `1` por el ID del investigador que quieres ver.
3. Haz clic en **"Send"**.
4. Verás toda la información del investigador: datos personales, títulos académicos y facultades a las que pertenece.

### 4.5 Cambios: actualizar datos

1. Abre **04 - Investigadores - CAMBIOS** → **"Cambio - actualizar datos de contacto"**.
2. Cambia el ID en la URL por el del investigador a modificar.
3. En el Body, deja solo los campos que quieres cambiar (no es necesario enviar todos).
4. Haz clic en **"Send"**.

### 4.6 Baja: desactivar un investigador

En el sistema, "dar de baja" no elimina la información sino que la marca como inactiva. Esto permite mantener el historial.

1. Abre **05 - Investigadores - BAJA** → **"Baja logica de investigador"**.
2. Cambia el ID en la URL por el del investigador a dar de baja.
3. Haz clic en **"Send"**.
4. Verifica con **"Verificar baja (ya no aparece en listado)"** que efectivamente desapareció del listado.

---

## 5. Mensajes comunes del sistema

Cuando envías una petición, el sistema responde con un número llamado "código de estado". Aquí está lo que significan:

| Código | Significado | ¿Qué hacer? |
|--------|-------------|--------------|
| **200** | Todo bien | Nada, la operación se completó. |
| **201** | Creado | Nada, el registro se creó exitosamente. |
| **400** | Datos incorrectos | Revisa que todos los campos obligatorios estén llenos y con el formato correcto. |
| **404** | No encontrado | El investigador que buscas no existe. Verifica el ID. |
| **409** | Conflicto | Ya existe un investigador con ese CUI o correo. Usa valores diferentes. |
| **500** | Error del servidor | Algo falló internamente. Revisa los logs con `docker compose logs`. |

### Ejemplo de error y cómo entenderlo

Si intentas crear un investigador con un CUI que ya existe, el sistema responderá:

```json
{
  "success": false,
  "message": "Ya existe un investigador con ese CUI o correo electrónico"
}
```

**Solución:** usa un CUI diferente.

Si envías un CUI con formato incorrecto (por ejemplo, menos de 13 dígitos):

```json
{
  "success": false,
  "message": "Datos de entrada inválidos",
  "errors": [
    { "msg": "El CUI debe tener exactamente 13 dígitos", "path": "numero_cui" }
  ]
}
```

**Solución:** corrige el CUI para que tenga exactamente 13 dígitos.

---

## 6. Apagar el sistema

Cuando termines de trabajar, escribe en la terminal:

```
docker compose down
```

Esto apaga el servicio pero **mantiene la información guardada**. Al encenderlo de nuevo, todos tus datos seguirán ahí.

Si quieres **borrar todos los datos y empezar de cero**, usa:

```
docker compose down -v
```

⚠️ **Cuidado:** este comando borra TODA la información de la base de datos de forma irreversible.

---

## 7. Solución de problemas comunes

### "Error: puerto ya en uso"

Algún otro programa está usando los puertos 3001 o 5432. Cierra ese programa o cambia los puertos en el archivo `docker-compose.yml`.

### "No se puede conectar a la base de datos"

Espera 30 segundos. La base de datos tarda un poco en estar lista la primera vez. Luego intenta de nuevo.

### "Los contenedores no se levantan"

Revisa los logs:

```
docker compose logs
```

O para un servicio específico:

```
docker compose logs ms-investigadores
docker compose logs postgres
```

### "Me sale error 409 al registrar"

Ya existe un investigador con ese CUI o correo electrónico. Usa valores únicos.

### "Me sale error 400 con 'Referencia inválida'"

Intentaste usar un ID de municipio, facultad o área científica que no existe. Consulta primero los catálogos (carpeta 01) para saber qué IDs están disponibles.

---

## 8. Información adicional

### Datos precargados

Al encender el sistema por primera vez, ya vienen cargados estos datos para que puedas empezar a hacer pruebas de inmediato:

- **22 departamentos** de Guatemala
- **10 municipios** principales
- **10 áreas científicas** (Ciencias de la Computación, Medicina, Ciberseguridad, etc.)
- **3 facultades** de ejemplo:
  - ID 1: FIIT - Facultad de Ingeniería, Industria y Tecnología
  - ID 2: FCS - Facultad de Ciencias de la Salud
  - ID 3: FCE - Facultad de Ciencias Económicas

### ¿Dónde está guardada la información?

Toda la información se guarda en un "volumen" de Docker llamado `postgres_data`. Esto significa que aunque apagues y enciendas la computadora, tus datos estarán ahí cuando vuelvas a encender el sistema.

### ¿A quién contactar si hay problemas?

Para consultas sobre el sistema, contacta al equipo de desarrollo del proyecto académico de la Universidad da Vinci de Guatemala.

---

## Glosario rápido

- **Contenedor:** una "caja virtual" donde corre un programa de forma aislada.
- **Docker:** el programa que maneja los contenedores.
- **API:** la forma en que dos programas se comunican entre sí.
- **Endpoint:** una "puerta" específica de la API para hacer una acción (ejemplo: crear un investigador).
- **CRUD:** Crear, Leer, Actualizar, Borrar (las 4 acciones básicas).
- **JSON:** el formato en que se envían y reciben los datos (texto con llaves `{}` y comillas).
- **Puerto:** el "número de puerta" por el que un servicio escucha peticiones.
- **Baja lógica:** marcar un registro como inactivo sin borrarlo realmente.
- **CUI:** Código Único de Identificación (DPI en Guatemala), número de 13 dígitos.

---

*Manual de usuario - MS Investigadores UDV Guatemala - Versión 1.0 - 2026*
