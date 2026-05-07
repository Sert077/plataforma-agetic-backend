> <p><a href="./README.md">Inicio</a> / Instalación</p>

# Manual de instalación

## 1. Especificación

El proyecto actualmente se compone de:

- 1 backend ([plataforma-tramites-estado-core-backend](https://gitlab.softwarelibre.gob.bo/agetic/plataforma-tramites-estado/plataforma-tramites-estado-core-backend))
- 1 frontend ([plataforma-tramites-estado-core-frontend](https://gitlab.softwarelibre.gob.bo/agetic/plataforma-tramites-estado/plataforma-tramites-estado-core-frontend))
- 1 conector Vault ([ms-conector-vault](https://gitlab.softwarelibre.gob.bo/agetic/plataforma-tramites-estado/ms-conector-vault)) para conectar con una instancia del Vault
- 1 Vault
- 1 RabbitMQ
- 1 MINIO
- 1 Redis
- 1 Reporteador ([reporteador-tramites-estado](https://gitlab.softwarelibre.gob.bo/agetic/plataforma-tramites-estado/reporteador-tramites-estado))
- 1 Firmador ([firmador-spring-boot](https://gitlab.softwarelibre.gob.bo/agetic/plataforma-tramites-estado/firmador-spring-boot))

## 2. Requerimientos

| Nombre       | Versión                       | Descripción                                                  | Instalación                                      |
| ------------ | ----------------------------- | ------------------------------------------------------------ | ------------------------------------------------ |
| `PostgreSQL` | ^16                           | Gestor de base de datos.                                     | https://www.postgresql.org/download/linux/debian |
| `NodeJS`     | ^22                           | Entorno de programación de JavaScript.                       | `nvm install 22` https://github.com/nvm-sh/nvm   |
| `NPM`        | ^11                           | Gestor de paquetes de NodeJS.                                | `npm install -g npm@10`                          |
| `PM2`        | ^5.3                          | Gestor avanzado de procesos de producción para NodeJS.       | `npm install -g pm2@5.3`                         |
| `RabbitMQ`   | ^3.11                         | Brocker para comunicación entre aplicaciones.                | https://rabbitmq.com/                            |
| `MinIO`      | ^RELEASE.2024-07-16T23-46-41Z | Una tienda de objetos compatible con S3 de alto rendimiento. | https://min.io/                                  |
| `Redis`      | redis:6-alpine                | Motor de base de datos en memoria.                           | https://redis.io/                                |

## 3. Instalación

### Clonación del proyecto e instalación de dependencias

```bash
# Clonación del proyecto
git clone https://gitlab.softwarelibre.gob.bo/agetic/plataforma-de-tramites-y-certificaciones/plataforma-tramites-estado-core-backend.git

# Ingresamos dentro de la carpeta del proyecto
cd plataforma-tramites-estado-core-backend

# Cambiamos a la rama develop
git checkout master

# Instalamos dependencias
npm ci
```

### Archivos de configuración.

Copiar archivos `.sample` y modificar los valores que sean necesarios (para más detalles revisa la sección **Variables
de entorno**).

```bash
# Variables de entorno globales
cp .env.sample .env

# [OPCIONAL] Para el modo producción
cp ecosystem.config.js.sample ecosystem.config.js
```

### Creación y configuración de la Base de Datos

```bash
# Creación de esquemas
CREATE SCHEMA proyecto;
CREATE SCHEMA usuarios;
CREATE SCHEMA parametricas;
CREATE SCHEMA entidades;
CREATE SCHEMA motor;
CREATE SCHEMA tramites;
```

Ver el archivo [database/scripts/README.md](./database/scripts/README.md)

Una vez se tenga creada la base de datos y sus respectivos esquemas ejecutar el siguiente comando para crear las tablas:

```bash
# Configura la base de datos.
npm run setup
```

### Despliegue de la aplicación

```bash
# Ejecución en modo desarrollo
npm run start

# Ejecución en modo desarrollo (live-reload)
npm run start:dev

# Ejecución en modo desarrollo (muestra logs de las consultas SQL)
npm run dev

# Ejecución en modo PRODUCCIÓN
npm run build
npm run start:prod

# Ejecución en modo PRODUCCIÓN (con proceso activo en segundo plano)
npm run build
pm2 start ecosystem.config.js
```

### Ejecución de pruebas unitarias y de integración

```bash
# Todas las pruebas
npm run test

# Pruebas e2e
npm run test:e2e

# Pruebas de cobertura
npm run test:cov
```

### Comandos útiles para el modo desarrollo

```bash
# Verifica la sintaxis
npm run lint

# Crea una nueva migración
npm run seeds:create database/seeds/addColumnCategoria

# Ejecuta las migraciones
npm run seeds:run
```

### Variables de entorno

**Datos de despliegue**

| Variable   | Valor por defecto | Descripción                                                    |
| ---------- | ----------------- | -------------------------------------------------------------- |
| `NODE_ENV` | `development`     | Ambiente de despliegue (`development`, `test` o `production`). |
| `PORT`     | `3000`            | Puerto en el que se levantará la aplicación.                   |

\*\*\* La URL de despliegue sería: `http://localhost:3000/api/estado`

**Configuración de la base de datos**

| Variable                 | Valor por defecto | Descripción                                                                             |
| ------------------------ | ----------------- | --------------------------------------------------------------------------------------- |
| `DB_HOST`                | `localhost`       | Host de la base de datos.                                                               |
| `DB_USERNAME`            | `postgres`        | nombre de usuario de la base de datos.                                                  |
| `DB_PASSWORD`            | `postgres`        | contraseña de la base de datos.                                                         |
| `DB_DATABASE`            | `ptc_db`          | nombre de la base de datos.                                                             |
| `DB_PORT`                | `5432`            | puerto de despliegue de la base de datos.                                               |
| `DB_USE_SSL`             | `false`           | Habilita (`true`) o deshabilita (`false`) el uso de SSL en la conexión.                 |
| `DB_VERIFY_SSL`          | `false`           | Si está en `true`, verifica la autenticidad del certificado SSL del servidor.           |
| `DB_SCHEMA`              | `proyecto`        | Para almacenar las tablas del proyecto, y todo lo relacionado con la lógica de negocio. |
| `DB_SCHEMA_USUARIOS`     | `usuarios`        | Para almacenar la tabla usuarios, roles y todo lo relacionado con la autenticación.     |
| `DB_SCHEMA_PARAMETRICAS` | `parametricas`    | Para almacenar tablas de tipo paramétricas.                                             |
| `DB_SCHEMA_ENTIDADES`    | `entidades`       | Para almacenar tablas de catálogo de entidades y entidades.                             |
| `DB_SCHEMA_MOTOR`        | `motor`           | Para almacenar tablas de flujos, nodos y conexiones.                                    |
| `DB_SCHEMA_TRAMITE`      | `tramites`        | Para almacenar tablas de catálogo de trámites y trámites.                               |

**Configuración general de la aplicación**

| Variable                     | Valor por defecto | Descripción                                                                  |
| ---------------------------- | ----------------- | ---------------------------------------------------------------------------- |
| `PATH_SUBDOMAIN`             | `api`             | Prefijo para todas las rutas de los servicios (Se debe mantener este valor). |
| `REQUEST_TIMEOUT_IN_SECONDS` | `30`              | Tiempo máximo de espera para devolver el resultado de una petición.          |

**Configuración para módulo de autenticación**

| Variable                   | Valor por defecto | Descripción                                                                             |
| -------------------------- | ----------------- | --------------------------------------------------------------------------------------- |
| `JWT_SECRET`               |                   | Llave para generar los tokens de autorización. Genera una llave fuerte para producción. |
| `JWT_EXPIRES_IN`           |                   | Tiempo de expiración del token de autorización en milisegundos.                         |
| `REFRESH_TOKEN_NAME`       | `jid`             |                                                                                         |
| `REFRESH_TOKEN_EXPIRES_IN` |                   | tiempo en milisegundos                                                                  |
| `REFRESH_TOKEN_ROTATE_IN`  |                   | tiempo en milisegundos                                                                  |
| `REFRESH_TOKEN_SECURE`     | `false`           |                                                                                         |
| `REFRESH_TOKEN_DOMAIN`     |                   | dominio de despliegue                                                                   |
| `REFRESH_TOKEN_PATH`       | `/`               |                                                                                         |

**Configuración para la integracion de autenticación con Ciudadanía Digital**

| Variable                        | Valor por defecto | Descripción                                                                            |
| ------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `OIDC_ISSUER`                   |                   | Url de ciudadanía digital (proveedor)                                                  |
| `OIDC_CLIENT_ID`                |                   | Cliente id de ciudadanía digital                                                       |
| `OIDC_CLIENT_SECRET`            |                   | Clave de cliente secreta de ciudadanía digital                                         |
| `OIDC_SCOPE`                    |                   | Parámetros opcionales y obligatorios que requiere el sistema cliente                   |
| `OIDC_REDIRECT_URI`             |                   | Url a redireccionar login                                                              |
| `OIDC_POST_LOGOUT_REDIRECT_URI` |                   | Url a direccionar logout                                                               |
| `SESSION_SECRET`                |                   | Llave para generar los tokens de autorización. Genera una llave fuerte para producción |

**Configurar la URL del frontend**

| Variable       | Valor por defecto | Descripción                                                           |
| -------------- | ----------------- | --------------------------------------------------------------------- |
| `URL_FRONTEND` |                   | dominio en el que se encuentra levantado el frontend, si corresponde. |

**Configuración de Logs**

| Variable                  | Valor por defecto | Descripción                                                                                |
| ------------------------- | ----------------- | ------------------------------------------------------------------------------------------ |
| `LOG_LEVEL`               | `info`            | Nivel de logs (en PRODUCCIÓN utilizar el valor `info`)                                     |
| `LOG_AUDIT`               | `application ...` | Habilita los logs de auditoria.                                                            |
| `LOG_CONSOLE`             | `true`            | Indica si se mostrarán los logs en la terminal (en PRODUCCIÓN utilizar el valor `false`)   |
| `LOG_SQL`                 | `true`            | Habilita los logs SQL (en PRODUCCIÓN utilizar el valor `false`)                            |
| `LOG_PATH`                | `/tmp/logs/`      | Ruta absoluta de la carpeta logs. Si esta vacio no se crearán los archvos.                 |
| `LOG_SIZE`                | `50M`             | Para el rotado de logs por tamaño (`K` = kilobytes, `M` = megabytes, `G` = gigabytes).     |
| `LOG_INTERVAL`            | `YM`              | Para el rotado de logs por tiempo (`Y` = cada año, `YM` = cada mes, `YMD` = cada día, ...) |
| `LOG_LOKI_URL`            |                   | Indica la URL del servicio de loki para el registro de logs.                               |
| `LOG_LOKI_USERNAME`       |                   | Indica el nombre de usuario para autenticarse con el servicio de loki.                     |
| `LOG_LOKI_PASSWORD`       |                   | Indica la contraseña de usuario para autenticarse con el servicio de loki.                 |
| `LOG_LOKI_BATCHING`       | `true`            | Habilitado el envío de logs por lote cuando se utiliza loki.                               |
| `LOG_LOKI_BATCH_INTERVAL` | `5`               | Tiempo en segundos para el envío de logs con loki si `LOG_BATCHING=true`.                  |

**Configuración de Swagger**

| Variable                      | Valor por defecto                       | Descripción                                           |
| ----------------------------- | --------------------------------------- | ----------------------------------------------------- |
| `SWAGGER_API_ENABLE`          | true                                    | Habilita la documentación de API's de Swagger         |
| `SWAGGER_API_NAME`            | Plataforma de tramites de certificación | Título de la documentación de Swagger                 |
| `SWAGGER_API_DESCRIPTION`     | Documentación de API´s proyecto PTC     | Descripción de las API's de Swagger                   |
| `SWAGGER_API_CURRENT_VERSION` | v1.0                                    | Versión de la documentación de Swagger                |
| `SWAGGER_API_ROOT`            | api/docs                                | Ruta de acceso a la documentación de API's de Swagger |

**Configuración de niveles de Agencias**

| Variable                 | Valor por defecto | Descripción                            |
| ------------------------ | ----------------- | -------------------------------------- |
| `MAX_DEPTH_ENTITY`       | 5                 | Máximo de niveles a crear (Vertical)   |
| `MAX_DEPTH_ENTITY_WIDTH` | 5                 | Máximo de niveles a crear (Horizontal) |

**Configuración de tamaño de archivos**

| Variable               | Valor por defecto | Descripción                              |
| ---------------------- | ----------------- | ---------------------------------------- |
| `MAX_SIZE_FILE_IMAGES` | 2097152           | Tamaño máximo de imagenes a subir, 2MB   |
| `MAX_SIZE_FILE_DOCS`   | 5242880           | Tamaño máximo de documentos a subir, 5MB |

**Configuración para el servicio de Mensajería Electrónica (Alertín), necasario para funcionamiento optimo del sistem**

| Variable    | Valor por defecto | Descripción                                                       |
| ----------- | ----------------- | ----------------------------------------------------------------- |
| `MSJ_URL`   |                   | URL de consumo al servicio de Mensajería Electrónico (Alertín).   |
| `MSJ_TOKEN` |                   | TOKEN de consumo al servicio de Mensajería Electrónico (Alertín). |

**Configuración para el servicio SEGIP de IOP, si corresponde**

| Variable          | Valor por defecto | Descripción                                              |
| ----------------- | ----------------- | -------------------------------------------------------- |
| `IOP_SEGIP_URL`   |                   | URL de consumo al servicio interoperabilidad de SEGIP.   |
| `IOP_SEGIP_TOKEN` |                   | Token de consumo al servicio interoperabilidad de SEGIP. |

**Configuración de conexión con el reporteador**

| Variable              | Valor por defecto   | Descripción                                    |
| --------------------- | ------------------- | ---------------------------------------------- |
| `URL_REPORTEADOR`     |                     | URL del servicio de reportes                   |
| `RUTA_PLANTILLAS_PDF` | plataforma-tramites | Ruta del NFS del reporteador de las plantillas |

**Configuración de conexión con el MINIO**

| Variable           | Valor por defecto | Descripción                             |
| ------------------ | ----------------- | --------------------------------------- |
| `MINIO_ACCESSKEY`  |                   | Llave de usuario de acceso al MINIO     |
| `MINIO_SECRETKEY`  |                   | Llave secreta de acceso al MINIO        |
| `MINIO_ENDPOINT`   | `127.0.0.1`       | Ruta del servicio MINIO                 |
| `MINIO_PORT`       | 9000              | Puerto de conexión al servicio MINIO    |
| `MINIO_BUCKET`     | minio             | Cubeta por defecto de MINIO             |
| `MINIO_SSL`        | false             | Flag de uso de certificado SSL al MINIO |
| `BUCKET_WORKFLOW`  | tramites          | Nombre de cubeta de tramites            |
| `BUCKET_TEMPLATES` | formularios       | Nombre de cubeta de plantillas          |
| `BUCKET_FILES`     | archivos          | Nombre de cubeta de archivos            |

**Configuración para el servicio de pagos con PPE**

```bash
# Generar el token con el comando siguiente y llevarlo al servicio de pagos
npm run command token

# Rutas de redireccion frontend y backend en el servicio de pagos
FRONTEND: '<URL_FRONTEND>/admin/mis-solicitudes/ppe'
BACKEND: '<URL_BACKEND>/api/ppe/notificacion'
```

| Variable  | Valor por defecto | Descripción                  |
| --------- | ----------------- | ---------------------------- |
| `PPE_URL` |                   | Url del servicio de pago PPE |

**Configuración del servicio GobBo**

| Variable          | Valor por defecto | Descripción                       |
| ----------------- | ----------------- | --------------------------------- |
| `IOP_GOBBO_URL`   |                   | Ruta del servicio GobBo           |
| `IOP_GOBBO_TOKEN` |                   | Token de acceso al servicio GobBo |

**Configuración para el servicio de Generación de QR Seguro, necesario para funcionamiento optimo del sistema**

| Variable           | Valor por defecto | Descripción                                             |
| ------------------ | ----------------- | ------------------------------------------------------- |
| `QR_SERVICE_URL`   |                   | URL de consumo al servicio de generacion de QR seguro.  |
| `QR_SERVICE_TOKEN` |                   | TOKEN de consumo al serviciode generacion de QR seguro. |

**Configuración para el firmador y sus encriptaciones**

```bash
# Generar la llave(key) y vector de inicio(iv) para el backend y servicio firmador
npm run firmador:generar-llave
```

| Variable           | Valor por defecto | Descripción                                       |
| ------------------ | ----------------- | ------------------------------------------------- |
| `FIRMADOR_URL`     |                   | Ruta del servicio                                 |
| `FIRMADOR_AES_KEY` |                   | Clave AES utilizada para la encriptación          |
| `FIRMADOR_AES_IV`  |                   | Vector de inicialización para la encriptación AES |

**Configuración del servicio de aprobaciones**

```bash
# Generar el token con el comando siguiente y llevarlo al servicio de aprobaciones
npm run command token

# Rutas de redireccion frontend y backend en el servicio de aprobaciones
FRONTEND: '<URL_FRONTEND>/admin/mis-solicitudes/aprobacion'
BACKEND: '<URL_BACKEND>/api/aprobaciones/notificacion'

```

| Variable                 | Valor por defecto | Descripción                                 |
| ------------------------ | ----------------- | ------------------------------------------- |
| `IOP_APROBACIONES_URL`   |                   | Ruta del servicio de aprobaciones           |
| `IOP_APROBACIONES_TOKEN` |                   | Token de acceso al servicio de aprobaciones |

**Configurar broker con RabbitMQ**

| Variable              | Valor por defecto | Descripción                                                                      |
| --------------------- | ----------------- | -------------------------------------------------------------------------------- |
| `RABBITMQ_HOST`       |                   | IP del servidor RabbitMQ.                                                        |
| `RABBITMQ_PORT`       | `5672`            | Puerto del servidor RabbitMQ.                                                    |
| `RABBITMQ_USER`       | `user`            | Usuario de acceso al servidor RabbitMQ.                                          |
| `RABBITMQ_PASS`       | `pass`            | Contraseña de acceso al servidor RabbitMQ.                                       |
| `RABBITMQ_EXCHANGE`   | `PTE_EXCHANGE`    | Nombre de Exchange para RabbitMQ.                                                |
| `RABBITMQ_QUEUE`      | `PTE_QUEUE`       | Prefijo para la creación de colas en RabbitQM.                                   |
| `RABBITMQ_KEY`        | `PTE_KEY`         | Llave para el canal de comunicación con el RabbitMQ.                             |
| `RABBITMQ_TIMEOUT`    | `30000`           | Tiempo de expiración de respuesta con RabbitMQ.                                  |
| `RABBITMQ_USE_SSL`    | `false`           | Habilita (`true`) o deshabilita (`false`) el uso de SSL al conectarse a RabbitMQ |
| `RABBITMQ_VERIFY_SSL` | `false`           | Si está en `true`, verifica la autenticidad del certificado SSL del servidor     |

**Configuración de Redis**

| Variable               | Valor por defecto | Descripción                                                                      |
| ---------------------- | ----------------- | -------------------------------------------------------------------------------- |
| `REDIS_HOST`           |                   | Ruta del servicio                                                                |
| `REDIS_PORT`           | 6379              | Puerto del servicio                                                              |
| `REDIS_PASSWORD`       | foobared          | Contraseña de acceso al servicio                                                 |
| `REDIS_SENTINEL_HOSTS` |                   | Lista de servidores Sentinel para alta disponibilidad                            |
| `REDIS_MASTER_SET`     |                   | Nombre del grupo maestro que gestiona Sentinel                                   |
| `REDIS_USE_SSL`        | `false`           | Habilita (`true`) o deshabilita (`false`) el uso de SSL al conectarse a RabbitMQ |
| `REDIS_VERIFY_SSL`     | `false`           | Si está en `true`, verifica la autenticidad del certificado SSL del servidor     |

**Configuración de Web Socket**

| Variable                | Valor por defecto | Descripción            |
| ----------------------- | ----------------- | ---------------------- |
| `WSS_PORT`              | 3316              | Puerto web socket      |
| `WEBSOCKET_ORIGIN_CORS` | \*                | Control de acceso CORS |
| `WSS_TRAMITE_ALERTA`    | Alerta            | Nombre del socket      |
| `WSS_TRAMITE_UPDATE`    | Actualiza         | Nombre del socket      |

**Configuración de crons**

| Variable                    | Valor por defecto      | Descripción                                                   |
| --------------------------- | ---------------------- | ------------------------------------------------------------- |
| `CRON_QUEUE`                | cronPlataformaTramites | Nombre de la cola donde se encolarán los trabajos CRON.       |
| `CRON_REFRESH_TOKEN_NAME`   | cronEliminarCaducos    | Nombre identificador del job.                                 |
| `CRON_REFRESH_TOKEN_TIME`   | `'*/5 * * * *'`        | Frecuencia de ejecución.                                      |
| `CRON_IOP_UNAVAILABLE_NAME` | cronIopUnavailable     | Nombre identificador del job para manejar IOP no disponibles. |
| `CRON_IOP_UNAVAILABLE_TIME` | `'0 * * * *'`          | Frecuencia de ejecución para IOP no disponibles.              |
| `CRON_IOP_EXPIRED_NAME`     | cronAsyncExpired       | Nombre identificador del job para manejar IOP expirados.      |
| `CRON_IOP_EXPIRED_TIME`     | `'0 0,12 * * *'`       | Frecuencia de ejecución del job para manejar IOP expirados.   |

**Configuración de mosparo**

| Variable             | Valor por defecto | Descripción                 |
| -------------------- | ----------------- | --------------------------- |
| `MOSPARO_HOST`       |                   | URL del servicio de mosparo |
| `MOSPARO_PUBLICKEY`  |                   | Llave pública de mosparo    |
| `MOSPARO_PRIVATEKEY` |                   | Llave privada de mosparo    |

**Configuración de lista blanca de dominios**

| Variable                | Valor por defecto       | Descripción                                                         |
| ----------------------- | ----------------------- | ------------------------------------------------------------------- |
| `LISTA_BLANCA_DOMINIOS` | .gob.bo,.mil.bo,.edu.bo | Lista blanca de dominios permitidos para configuración de servicios |

## Configuración de Throttling

| Variable     | Valor por defecto | Descripción                                                       |
| ------------ | ----------------- | ----------------------------------------------------------------- |
| `SYNC_LIMIT` | `10`              | Cantidad máxima de requests permitidas por IP en la ruta limitada |
| `SYNC_TTL`   | `60`              | Ventana de tiempo en segundos para contar los requests            |

## Configuración de límite de tamaño del body de la petición ()

| Variable             | Valor por defecto | Descripción                                                        |
| -------------------- | ----------------- | ------------------------------------------------------------------ |
| `BODY_LIMIT_REQUEST` | `2`               | Tamaño em Mb del cuerpo permitido en peticiones al crear servicios |

### Monitoreo de logs

Para más info sobre los códigos de error ver el archivo [src/core/logger/README.md](./src/core/logger/README.md)

Esta configuración es opcional y se utiliza para visualizar logs en tiempo real. Puede encontrar más información
respecto al despliegue de estos servicios en el siguiente enlace:

- [Proyectos Base / Utilidades / Gestión Logs](https://gitlab.softwarelibre.gob.bo/agetic/proyectos-base/utilidades/gestion-logs)
