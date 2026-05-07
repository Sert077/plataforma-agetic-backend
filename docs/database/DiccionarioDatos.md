# Diccionario de datos

## Esquema: entidades

### Tabla: archivos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                         |
| ---------------------- | --------------------------- | ---- | ------------------ | -------------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                                |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                        |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                 |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                  |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación         |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación           |
| id                     | uuid                        | NO   | uuid_generate_v4() | Identificador único del archivo                    |
| nombre                 | text                        | NO   |                    | nombre                                             |
| tipo                   | character varying           | NO   |                    | Tipo de archivo                                    |
| mimetype               | character varying           | NO   |                    | Mimetype de archivo                                |
| temporal               | boolean                     | NO   | false              | True si el archivo es temporal                     |
| id_entidad             | uuid                        | NO   |                    | Clave foránea que referencia la tabla de entidades |

### Tabla: campos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del campo                     |
| icono                  | character varying           | NO   |                    | Icono del campo                            |
| tipo                   | character varying           | NO   |                    | Tipo del campo                             |
| titulo                 | character varying           | NO   |                    | Título del campo                           |
| categoria              | character varying           | NO   |                    | Subtipo del campo                          |
| descripcion            | character varying           | NO   |                    | Descripción del campo                      |
| datos                  | jsonb                       | NO   |                    | Datos del campo                            |
| grupos                 | ARRAY                       | NO   |                    | Grupos al que pertenece el campo           |

### Tabla: catalogo-entidades

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la entidad                 |
| denominacion           | character varying           | NO   |                    | Nombre de la entidad                       |
| sigla                  | character varying           | NO   |                    | Sigla de la entidad                        |
| logo                   | character varying           | SI   |                    | Logo de la entidad                         |
| codigo                 | integer                     | SI   |                    | Código de la entidad                       |
| id_entidad             | integer                     | SI   |                    | Id de la entidad sincronizada de Gob.bo    |

### Tabla: cierres

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la tabla de cierre         |
| profundidad            | integer                     | NO   |                    |                                            |
| id_ancestro            | uuid                        | SI   |                    |                                            |
| id_descendiente        | uuid                        | NO   |                    |                                            |
| id_raiz                | uuid                        | NO   |                    |                                            |

### Tabla: credenciales

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto          | Comentario                                                 |
| ---------------------- | --------------------------- | ---- | -------------------------- | ---------------------------------------------------------- |
| \_estado               | character varying           | NO   |                            | Estado del registro                                        |
| \_transaccion          | character varying           | NO   |                            | Tipo de operación ejecutada                                |
| \_usuario_creacion     | uuid                        | NO   |                            | Id de usuario que creó el registro                         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()                      | Fecha de creación                                          |
| \_usuario_modificacion | uuid                        | SI   |                            | Id de usuario que realizó una modificación                 |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()                      | Fecha en que se realizó una modificación                   |
| id                     | uuid                        | NO   | uuid_generate_v4()         | Código único de la credencial                              |
| nombre                 | character varying           | NO   |                            | Nombre de la credencial                                    |
| descripcion            | character varying           | SI   |                            | Descripción de la credencial                               |
| credencial             | text                        | NO   |                            | Código de la credencial                                    |
| id_entidad             | uuid                        | NO   |                            | Referencia de la entidad a la cúal pertenece el credencial |
| tipo                   | character varying           | NO   | 'TOKEN'::character varying | Tipo de la credencial                                      |
| contrasena             | character varying           | SI   |                            | Contraseña del certificado p12                             |
| codigo                 | character varying           | NO   |                            | Código identificador de credencial                         |

### Tabla: entidades

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la entidad                 |
| nombre                 | character varying           | NO   |                    | Nombre de la entidad                       |
| sigla                  | character varying           | NO   |                    | Sigla de la entidad                        |
| id_entidad_gobbo       | integer                     | SI   |                    | Id de la entidad en Gob.bo                 |

### Tabla: formularios

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de formulario                 |
| hash                   | text                        | NO   |                    | Hash del archivo                           |
| nombre_archivo         | character varying           | NO   |                    | Nombre del archivo                         |
| descripcion            | character varying           | SI   |                    | Descripción del archivo                    |
| codigo                 | character varying           | NO   |                    | Código único de formulario                 |
| version_mayor          | integer                     | SI   |                    | Versión mayor del formulario               |
| version_menor          | integer                     | SI   |                    | Versión menor del formulario               |
| codigo_formulario      | character varying           | SI   |                    | Código de formulario                       |
| tipo                   | character varying           | NO   |                    | Tipo del formulario                        |
| servicios              | text                        | SI   |                    | Lista de servicios usados en el formulario |
| id_entidad             | uuid                        | NO   |                    | Clave foranea de la tabla entidad          |
| cite                   | character varying           | NO   |                    | CITE del formulario                        |
| vigencia               | jsonb                       | SI   |                    | Vigencia del certificado                   |
| metadata               | jsonb                       | SI   |                    | Metadata del formulario                    |

### Tabla: objetos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del campo                     |
| nombre                 | character varying           | NO   |                    | Nombre del objeto                          |
| json                   | jsonb                       | SI   |                    | contenido en JSON del objeto               |
| descripcion            | character varying           | SI   |                    | Descripción del objeto                     |
| tipo_componente        | character varying           | NO   |                    | Tipo de componente                         |
| id_entidad             | uuid                        | SI   |                    | Clave foranea de la tabla entidad          |
| grupos                 | ARRAY                       | SI   |                    | Grupos al que pertenece el objeto          |

### Tabla: peticiones

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la petición                |
| titulo                 | character varying           | NO   |                    | Titulo de la petición                      |
| descripcion            | character varying           | SI   |                    | descripcion de la petición                 |
| tipo                   | character varying           | NO   |                    | Tipo de la petición                        |
| categoria              | character varying           | NO   |                    | Categoria de la petición                   |
| codigo                 | character varying           | NO   |                    | Codigo identificador de servicio           |
| url_base               | character varying           | NO   |                    | URL Base de la petición                    |
| url_recurso            | character varying           | SI   |                    | URL Recurso de la petición                 |
| url_estado             | character varying           | SI   |                    | URL Estado de la petición                  |
| metodo                 | character varying           | NO   |                    | metodo de la petición GET - POST - PATCH   |
| encabezados            | jsonb                       | SI   |                    | Encabezados de la peticion                 |
| parametros             | jsonb                       | SI   |                    | parametros de la petición                  |
| parametros_ruta        | jsonb                       | SI   |                    | parámetros dinámicos en la ruta            |
| body                   | jsonb                       | SI   |                    | Cuerpo de la petición                      |
| respuesta              | jsonb                       | SI   |                    | respuesta de la petición                   |
| configuracion          | jsonb                       | NO   |                    | configuracion de la petición               |
| respuesta_peticion     | jsonb                       | SI   |                    | Respuesta de prueba de la petición         |
| id_entidad             | uuid                        | SI   |                    | Identificado foraneo de la entidad         |

## Esquema: motor

### Tabla: asignaciones_permisos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto          | Comentario                                                                           |
| ---------------------- | --------------------------- | ---- | -------------------------- | ------------------------------------------------------------------------------------ |
| \_estado               | character varying           | NO   |                            | Estado del registro                                                                  |
| \_transaccion          | character varying           | NO   |                            | Tipo de operación ejecutada                                                          |
| \_usuario_creacion     | uuid                        | NO   |                            | Id de usuario que creó el registro                                                   |
| \_fecha_creacion       | timestamp without time zone | NO   | now()                      | Fecha de creación                                                                    |
| \_usuario_modificacion | uuid                        | SI   |                            | Id de usuario que realizó una modificación                                           |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()                      | Fecha en que se realizó una modificación                                             |
| id                     | uuid                        | NO   | uuid_generate_v4()         | Código único del permiso                                                             |
| tipo                   | character varying           | NO   | 'TODOS'::character varying | Indica el tipo de asignación que se realizara TODOS - ALEATORIO - USUARIO_ESPECIFICO |
| permisos               | jsonb                       | SI   |                            | lista de permisos asignados                                                          |
| id_grupo               | uuid                        | NO   |                            | clave foránea que referencia la tabla grupo                                          |
| id_nodo                | uuid                        | NO   |                            | clave foránea que referencia la tabla nodo                                           |

### Tabla: conexiones

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                     |
| ---------------------- | --------------------------- | ---- | ------------------ | ---------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                            |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                    |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro             |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                              |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación     |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación       |
| id                     | uuid                        | NO   | uuid_generate_v4() | Identificador único de conexión                |
| destino                | uuid                        | NO   |                    | Destino de la conexión                         |
| tipo                   | character varying           | NO   |                    | Tipo de la conexión                            |
| metadata               | jsonb                       | NO   |                    | Metadata de la conexión                        |
| id_nodo                | uuid                        | NO   |                    | Clave foránea que referencia la tabla de nodos |

### Tabla: flujos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                      |
| ---------------------- | --------------------------- | ---- | ------------------ | ----------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                             |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                     |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro              |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                               |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación      |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación        |
| id                     | uuid                        | NO   | uuid_generate_v4() | Identificador único de flujo                    |
| nombre                 | character varying           | NO   |                    | Nombre del flujo                                |
| descripcion            | character varying           | SI   |                    | Descripción del flujo                           |
| id_tramite             | uuid                        | NO   |                    | Clave foránea del trámite                       |
| version_entera         | integer                     | SI   |                    | La parte entera de la versión del flujo         |
| version_decimal        | integer                     | SI   |                    | La parte decimal de la versión del flujo        |
| tipo                   | character varying           | NO   |                    | Tipo del flujo                                  |
| rectificacion          | boolean                     | NO   | false              | Indica si el flujo es rectificación del trámite |

### Tabla: nodos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                      |
| ---------------------- | --------------------------- | ---- | ------------------ | ----------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                             |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                     |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro              |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                               |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación      |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación        |
| id                     | uuid                        | NO   | uuid_generate_v4() | Identificador único del nodo                    |
| posicion               | jsonb                       | NO   |                    | Posición del nodo                               |
| nombre                 | character varying           | NO   |                    | Nombre del nodo                                 |
| descripcion            | character varying           | SI   |                    | Descripción del nodo                            |
| tipo                   | character varying           | NO   |                    | Tipo del nodo                                   |
| codigo                 | character varying           | NO   |                    | Código del nodo                                 |
| configuracion          | jsonb                       | SI   |                    | Json que guarda la configuración del nodo       |
| id_recurso             | uuid                        | SI   |                    | Identificador referencial del recurso           |
| id_flujo               | uuid                        | NO   |                    | Clave foránea que referencia la tabla de flujos |
| camino                 | character varying           | SI   |                    | Tipo de la conexión                             |

### Tabla: plantillas

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                         |
| ---------------------- | --------------------------- | ---- | ------------------ | -------------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                                |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                        |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                 |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                  |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación         |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación           |
| id                     | uuid                        | NO   | uuid_generate_v4() | Identificador único del plantilla                  |
| nombre                 | character varying           | NO   |                    | Nombre de la plantilla                             |
| id_nodo                | uuid                        | NO   |                    | Clave foránea que referencia la tabla de nodos     |
| id_entidad             | uuid                        | NO   |                    | Clave foránea que referencia la tabla de entidades |

### Tabla: usuarios_asignados

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                               |
| ---------------------- | --------------------------- | ---- | ------------------ | -------------------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                                      |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                              |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                       |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                        |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación               |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación                 |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del permiso                                 |
| orden                  | bigint                      | NO   |                    | Registro de asignación de usuarios                       |
| id_usuario             | uuid                        | NO   |                    | Clave foránea que referencia la tabla usuarios           |
| id_asignacion_permiso  | uuid                        | NO   |                    | Clave foránea que referencia la tabla asignación permiso |

## Esquema: parametricas

### Tabla: parametros

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del parámetro                 |
| codigo                 | character varying           | NO   |                    | Código de parámetro                        |
| nombre                 | character varying           | NO   |                    | Nombre de parámetro                        |
| grupo                  | character varying           | NO   |                    | Grupo de parámetro                         |
| descripcion            | character varying           | NO   |                    | Descripción de parámetro                   |
| extra_data             | jsonb                       | SI   |                    | Datos extras de la paramétrica             |

## Esquema: proyecto

### Tabla: decision

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de Decision                   |
| entrada                | jsonb                       | NO   |                    | Datos de consulta                          |
| respuesta              | jsonb                       | SI   |                    | Datos de respuesta                         |
| tipo                   | USER-DEFINED                | NO   |                    | Tipo de evaluación                         |
| id_tramite_paso        | uuid                        | NO   |                    | Identificador referencial del tramite paso |

### Tabla: iop

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de IOP                        |
| servicio               | text                        | NO   |                    | Nombre del servicio                        |
| endpoint               | text                        | NO   |                    | Url del servicio                           |
| entrada                | jsonb                       | NO   |                    | Datos de consulta                          |
| respuesta              | jsonb                       | SI   |                    | Datos de respuesta                         |
| metadata               | jsonb                       | SI   |                    | Datos extras de la consulta                |
| id_tramite_paso        | uuid                        | SI   |                    | Clave foranea de tramite paso              |

### Tabla: migrations

| Columna   | Tipo de Dato      | Nulo | Valor por Defecto                               | Comentario |
| --------- | ----------------- | ---- | ----------------------------------------------- | ---------- |
| id        | integer           | NO   | nextval('proyecto.migrations_id_seq'::regclass) |            |
| timestamp | bigint            | NO   |                                                 |            |
| name      | character varying | NO   |                                                 |            |

### Tabla: session

| Columna     | Tipo de Dato                | Nulo | Valor por Defecto | Comentario                               |
| ----------- | --------------------------- | ---- | ----------------- | ---------------------------------------- |
| expiredAt   | bigint                      | NO   |                   | Fecha de expiración de sesión            |
| id          | character varying           | NO   |                   | Id de la sesión                          |
| json        | text                        | NO   |                   | Información de la sesión en formato json |
| destroyedAt | timestamp without time zone | SI   |                   | Fecha de eliminación o cierre de sesión  |

### Tabla: typeorm_metadata

| Columna  | Tipo de Dato      | Nulo | Valor por Defecto | Comentario |
| -------- | ----------------- | ---- | ----------------- | ---------- |
| type     | character varying | NO   |                   |            |
| database | character varying | SI   |                   |            |
| schema   | character varying | SI   |                   |            |
| table    | character varying | SI   |                   |            |
| name     | character varying | SI   |                   |            |
| value    | text              | SI   |                   |            |

## Esquema: tramites

### Tabla: bitacora_tramite

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                                        |
| ---------------------- | --------------------------- | ---- | ------------------ | ----------------------------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                                               |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                                       |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                                |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                                 |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación                        |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación                          |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la bitácora tramite                               |
| id_tramite_paso        | uuid                        | SI   |                    | Clave foránea del paso del trámite                                |
| estado_paso            | character varying           | NO   |                    | Registra los estados por los que paso el cada nodo por el tramite |

### Tabla: catalogo-categorias

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la categoría               |
| nombre                 | character varying           | NO   |                    | Nombre de la categoría                     |
| slug                   | character varying           | NO   |                    | Slug de la categoría                       |
| descripcion            | character varying           | SI   |                    | Descripción de la categoría                |
| icono                  | character varying           | SI   |                    | Ícono de la categoría                      |
| id_categoria           | integer                     | SI   |                    | Id de la categoría sincronizada de Gob.bo  |

### Tabla: catalogo-tramites

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la entidad                 |
| slug_tramite           | character varying           | NO   |                    | Slug del trámite                           |
| nombre                 | character varying           | NO   |                    | Nombre del trámite                         |
| sigla                  | character varying           | SI   |                    | Sigla del trámite                          |
| descripcion            | character varying           | SI   |                    | Descripción del trámite                    |
| id_entidad             | integer                     | NO   |                    | Id de la entidad                           |
| id_tramite             | integer                     | NO   |                    | Id del trámite                             |
| categorias             | character varying           | SI   |                    | Las categorías                             |

### Tabla: catalogo-tramites-categorias

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del tramite categoría         |
| id_catalogo_categoria  | uuid                        | NO   |                    | Clave foránea de catalogo categorías       |
| id_catalogo_tramite    | uuid                        | NO   |                    | Clave foránea de catalogo trámites         |

### Tabla: tramite-pasos-operadores

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                         |
| ---------------------- | --------------------------- | ---- | ------------------ | -------------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                                |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                        |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                 |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                  |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación         |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación           |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del producto                          |
| id_tramite_paso        | uuid                        | NO   |                    | Llave foránea a la tabla TramitePaso               |
| id_usuario_rol         | uuid                        | NO   |                    | El usuario asignado al tramite (debe ser OPERADOR) |
| observacion            | character varying           | SI   |                    | Campo para las observaciones                       |

### Tabla: tramite-productos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | identificador único del producto           |
| descripcion            | character varying           | NO   |                    | La descripción del producto                |
| codigo                 | character varying           | NO   |                    | El código del producto                     |
| precio_unitario        | numeric                     | NO   |                    | El precio unitario del producto            |
| unidad_medida          | integer                     | NO   |                    | La unidad de medida del producto           |
| cantidad               | integer                     | NO   |                    | Cantidad de producto                       |
| id_tramite_paso        | uuid                        | NO   |                    |                                            |

### Tabla: tramite_archivos

| Columna                  | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                           |
| ------------------------ | --------------------------- | ---- | ------------------ | ---------------------------------------------------- |
| \_estado                 | character varying           | NO   |                    | Estado del registro                                  |
| \_transaccion            | character varying           | NO   |                    | Tipo de operación ejecutada                          |
| \_usuario_creacion       | uuid                        | NO   |                    | Id de usuario que creó el registro                   |
| \_fecha_creacion         | timestamp without time zone | NO   | now()              | Fecha de creación                                    |
| \_usuario_modificacion   | uuid                        | SI   |                    | Id de usuario que realizó una modificación           |
| \_fecha_modificacion     | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación             |
| id                       | uuid                        | NO   | uuid_generate_v4() | Código único de la entidad                           |
| hash                     | text                        | SI   |                    | Hash del archivo                                     |
| tipo                     | USER-DEFINED                | SI   |                    | Tipo del archivo del trámite                         |
| nombre                   | text                        | SI   |                    | nombre Del Archivo                                   |
| clave                    | text                        | SI   |                    | uuid Del Archivo generado por front                  |
| firmado                  | boolean                     | NO   | false              | Atributo que indica si el documento ha sido firmado  |
| aprobado                 | boolean                     | NO   | false              | Atributo que indica si el documento ha sido aprobado |
| metadata                 | jsonb                       | SI   |                    | Metadata del archivo                                 |
| id_tramite_paso          | uuid                        | SI   |                    | Clave foránea del paso del trámite                   |
| id_tramite_certificacion | uuid                        | SI   |                    | Clave foránea del tramite de certificación           |
| id_entidad               | uuid                        | SI   |                    | Clave foránea de la entidad                          |

### Tabla: tramite_certificaciones

| Columna                  | Tipo de Dato                | Nulo | Valor por Defecto           | Comentario                                                                                  |
| ------------------------ | --------------------------- | ---- | --------------------------- | ------------------------------------------------------------------------------------------- |
| \_estado                 | character varying           | NO   |                             | Estado del registro                                                                         |
| \_transaccion            | character varying           | NO   |                             | Tipo de operación ejecutada                                                                 |
| \_usuario_creacion       | uuid                        | NO   |                             | Id de usuario que creó el registro                                                          |
| \_fecha_creacion         | timestamp without time zone | NO   | now()                       | Fecha de creación                                                                           |
| \_usuario_modificacion   | uuid                        | SI   |                             | Id de usuario que realizó una modificación                                                  |
| \_fecha_modificacion     | timestamp without time zone | SI   | now()                       | Fecha en que se realizó una modificación                                                    |
| id                       | uuid                        | NO   | uuid_generate_v4()          | Código único del trámite certificación                                                      |
| numero                   | bigint                      | NO   | '0'::bigint                 | numero de tramite auto incrementable y único                                                |
| codigo                   | character varying           | NO   |                             | Código del tramite certificación estructura SiglaEntidadPadre/alfanumeroAleatoriode6digitos |
| tipo                     | character varying           | SI   |                             | Tipo de trámite certificación                                                               |
| id_tramite               | uuid                        | SI   |                             | Clave foránea del trámite                                                                   |
| id_flujo                 | uuid                        | SI   |                             | Clave foránea del flujo                                                                     |
| id_usuario_solicitante   | uuid                        | NO   |                             | id de usuario que solicitara el tramite                                                     |
| id_usuario_rechazo       | uuid                        | SI   |                             | id de usuario que rechazó el trámite                                                        |
| id_tramite_paso_actual   | uuid                        | SI   |                             | el id del paso actual del tramite que realiza el ciudadano                                  |
| id_entidad_actual        | uuid                        | NO   |                             | id de la entidad actual donde se encuentra el trámite                                       |
| fecha_conclusion         | timestamp without time zone | SI   |                             | Fecha de conclusión del trámite                                                             |
| camino                   | character varying           | SI   | 'NORMAL'::character varying | Tipo de camino por el cual esta ejecutándose el nodo                                        |
| id_tramite_rectificacion | uuid                        | SI   |                             | Id del trámite rectificación                                                                |

### Tabla: tramite_entidades

| Columna                  | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                          |
| ------------------------ | --------------------------- | ---- | ------------------ | --------------------------------------------------- |
| \_estado                 | character varying           | NO   |                    | Estado del registro                                 |
| \_transaccion            | character varying           | NO   |                    | Tipo de operación ejecutada                         |
| \_usuario_creacion       | uuid                        | NO   |                    | Id de usuario que creó el registro                  |
| \_fecha_creacion         | timestamp without time zone | NO   | now()              | Fecha de creación                                   |
| \_usuario_modificacion   | uuid                        | SI   |                    | Id de usuario que realizó una modificación          |
| \_fecha_modificacion     | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación            |
| id                       | uuid                        | NO   | uuid_generate_v4() | Código único                                        |
| id_tramite_certificacion | uuid                        | NO   |                    | Identificador referencial del trámite certificación |
| id_entidad               | uuid                        | NO   |                    | Identificador referencial de la entidad             |

### Tabla: tramite_notificacion

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de Notificación               |
| notificacion           | jsonb                       | SI   |                    | Datos de notificación                      |
| urlRedireccion         | character varying           | SI   |                    | Url de redirección                         |
| tiempo_espera          | integer                     | NO   |                    | tiempo de espera en días                   |
| id_tramite_paso        | uuid                        | NO   |                    | Identificador referencial del tramite paso |

### Tabla: tramite_observacion

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la observación de trámite  |
| id_tramite_paso        | uuid                        | SI   |                    | Clave foránea del paso del trámite         |
| observacion            | jsonb                       | NO   | '[]'::jsonb        | Registra la observación del tramite        |
| tipo                   | character varying           | NO   |                    | Tipo de la observación                     |

### Tabla: tramite_pasos

| Columna                   | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                                           |
| ------------------------- | --------------------------- | ---- | ------------------ | -------------------------------------------------------------------- |
| \_estado                  | character varying           | NO   |                    | Estado del registro                                                  |
| \_transaccion             | character varying           | NO   |                    | Tipo de operación ejecutada                                          |
| \_usuario_creacion        | uuid                        | NO   |                    | Id de usuario que creó el registro                                   |
| \_fecha_creacion          | timestamp without time zone | NO   | now()              | Fecha de creación                                                    |
| \_usuario_modificacion    | uuid                        | SI   |                    | Id de usuario que realizó una modificación                           |
| \_fecha_modificacion      | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación                             |
| id                        | uuid                        | NO   | uuid_generate_v4() | Código único del trámites pasos                                      |
| id_nodo                   | uuid                        | SI   |                    | Clave foránea de nodo                                                |
| id_tramite_certificacion  | uuid                        | SI   |                    | Clave foránea de trámite certificación                               |
| accion                    | character varying           | SI   |                    | Acción del evento                                                    |
| estado_bandeja            | character varying           | SI   |                    | Estado del paso para listar por bandejas este estado no sera visible |
| observacion               | text                        | SI   |                    | Observación del evento                                               |
| es_reintento              | text                        | SI   |                    | bandera para identificar los pasos que se crearon por reintento      |
| id_grupo                  | uuid                        | SI   |                    | Clave foránea de grupo                                               |
| id_usuario_rol            | uuid                        | SI   |                    | Clave foránea de la tabla usuario rol                                |
| estado_editable           | character varying           | SI   |                    | estado intermedio del nodo, este sea visible                         |
| estado_custom             | character varying           | SI   |                    | estados del nodo configurados por el usuario                         |
| cite                      | character varying           | SI   |                    | cite del formulario o certificado                                    |
| id_paso_pisado            | uuid                        | SI   |                    | id del tramite paso pisado cuando vuelve al mismo paso               |
| fecha_inicio_atencion     | timestamp without time zone | SI   |                    | Fecha de inicio de atención del paso                                 |
| fecha_conclusion_atencion | timestamp without time zone | SI   |                    | Fecha de conclusion de atención del paso                             |
| metadata                  | jsonb                       | SI   |                    | Metadata del paso                                                    |

### Tabla: tramites

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la entidad                 |
| nombre                 | character varying           | NO   |                    | Nombre del trámite                         |
| descripcion            | character varying           | SI   |                    | Descripción del trámite                    |
| sigla                  | character varying           | SI   |                    | Sigla del trámite                          |
| es_homologado          | boolean                     | SI   | false              | Si es un tramite homologado es true        |
| id_entidad             | uuid                        | NO   |                    | Id de la entidad                           |
| id_catalogo_tramite    | uuid                        | SI   |                    | Clave foránea del catalogo de trámites     |
| metadata               | jsonb                       | SI   |                    | Metadata de trámite                        |

### Tabla: tramites_aprobaciones

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                  |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                         |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                 |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro          |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                           |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación  |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación    |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de la entidad                  |
| uuidDocumento          | uuid                        | SI   |                    |                                             |
| transaccion_id         | character varying           | SI   |                    |                                             |
| codigo_operacion       | character varying           | SI   |                    |                                             |
| observacion            | character varying           | SI   |                    |                                             |
| id_tramite_archivo     | uuid                        | SI   |                    | Clave foránea de la tabla tramites_archivos |

### Tabla: tramites_pagos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                 |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                        |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro         |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                          |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación   |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código de orden PPE                        |
| codigoTransaccion      | character varying           | NO   |                    | Código de la transacción generado por PPE  |
| url                    | character varying           | NO   |                    | La url de redirección a la PPE             |
| estado_ppe             | character varying           | NO   |                    | Estado de la transacción en PPE            |
| notificacion           | jsonb                       | SI   |                    | Cuerpo de la notificación PPE              |
| id_tramite_paso        | uuid                        | NO   |                    | Clave foránea de tramite paso              |

## Esquema: usuarios

### Tabla: casbin_rule

| Columna | Tipo de Dato      | Nulo | Valor por Defecto                                | Comentario                                                                                            |
| ------- | ----------------- | ---- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| id      | integer           | NO   | nextval('usuarios.casbin_rule_id_seq'::regclass) | Clave primaria de la tabla CasbinRule                                                                 |
| ptype   | character varying | SI   |                                                  | Tipo de política (p,g)                                                                                |
| v0      | character varying | SI   |                                                  | Regla de acceso (roles)                                                                               |
| v1      | character varying | SI   |                                                  | Regla de acceso (rutas)                                                                               |
| v2      | character varying | SI   |                                                  | Regla de acceso (GET, POST, PATCH, DELETE para backend y read, update, create y delete para frontend) |
| v3      | character varying | SI   |                                                  | Regla de acceso (Backend, Frontend)                                                                   |
| v4      | character varying | SI   |                                                  | Regla de acceso                                                                                       |
| v5      | character varying | SI   |                                                  | Regla de acceso                                                                                       |
| v6      | character varying | SI   |                                                  | Regla de acceso                                                                                       |

### Tabla: grupos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                                          |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                                                 |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                                         |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                                  |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                                   |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación                          |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación                            |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del grupo                                              |
| nombre                 | character varying           | NO   |                    | Nombre del grupo                                                    |
| descripcion            | character varying           | SI   |                    | Descripción del grupo                                               |
| id_entidad             | uuid                        | NO   |                    | Referencia a la entidad que pertenece este grupo                    |
| es_solicitante         | boolean                     | SI   |                    | bandera para definir el grupo solicitante por defecto en una unidad |

### Tabla: grupos_usuarios

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                     |
| ---------------------- | --------------------------- | ---- | ------------------ | ---------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                            |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                    |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro             |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                              |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación     |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación       |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único de grupos-usuarios                |
| id_grupo               | uuid                        | NO   |                    | Referencia a un grupo                          |
| id_usuario             | uuid                        | NO   |                    | Referencia al usuario perteneciente a un grupo |

### Tabla: modulos

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto                            | Comentario                                                |
| ---------------------- | --------------------------- | ---- | -------------------------------------------- | --------------------------------------------------------- |
| \_estado               | character varying           | NO   |                                              | Estado del registro                                       |
| \_transaccion          | character varying           | NO   |                                              | Tipo de operación ejecutada                               |
| \_usuario_creacion     | uuid                        | NO   |                                              | Id de usuario que creó el registro                        |
| \_fecha_creacion       | timestamp without time zone | NO   | now()                                        | Fecha de creación                                         |
| \_usuario_modificacion | uuid                        | SI   |                                              | Id de usuario que realizó una modificación                |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()                                        | Fecha en que se realizó una modificación                  |
| id                     | bigint                      | NO   | nextval('usuarios.modulos_id_seq'::regclass) | Clave primaria de la tabla Módulo                         |
| label                  | character varying           | NO   |                                              | Etiqueta del módulo para el Sidebar del proyecto          |
| url                    | character varying           | NO   |                                              | Ruta para acceder al módulo                               |
| nombre                 | character varying           | NO   |                                              | Nombre del módulo                                         |
| propiedades            | jsonb                       | NO   |                                              | Propiedades definidas del módulo, como orden, icono, etc. |
| id_modulo              | bigint                      | SI   |                                              | Clave foránea que índica que pertenece a otro módulo      |

### Tabla: personas

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto       | Comentario                                                                                        |
| ---------------------- | --------------------------- | ---- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| \_estado               | character varying           | NO   |                         | Estado del registro                                                                               |
| \_transaccion          | character varying           | NO   |                         | Tipo de operación ejecutada                                                                       |
| \_usuario_creacion     | uuid                        | NO   |                         | Id de usuario que creó el registro                                                                |
| \_fecha_creacion       | timestamp without time zone | NO   | now()                   | Fecha de creación                                                                                 |
| \_usuario_modificacion | uuid                        | SI   |                         | Id de usuario que realizó una modificación                                                        |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()                   | Fecha en que se realizó una modificación                                                          |
| id                     | uuid                        | NO   | uuid_generate_v4()      | Código único de la Persona                                                                        |
| uuid_ciudadano         | uuid                        | SI   |                         | UUID de Ciudadanía Digital                                                                        |
| nombres                | character varying           | SI   |                         | Nombre de la persona                                                                              |
| primer_apellido        | character varying           | SI   |                         | Primer apellido de la persona                                                                     |
| segundo_apellido       | character varying           | SI   |                         | Segundo apellido de la persona                                                                    |
| tipo_documento         | character varying           | NO   | 'CI'::character varying | Tipo de documento de la persona (CI, Pasaporte, otros)                                            |
| tipo_documento_otro    | character varying           | SI   |                         | Otro tipo de documento de la persona, si existe                                                   |
| nro_documento          | character varying           | NO   |                         | Número de documento de la persona                                                                 |
| fecha_nacimiento       | date                        | SI   |                         | Fecha de nacimiento de la persona                                                                 |
| telefono               | character varying           | SI   |                         | Teléfono de la persona                                                                            |
| genero                 | character varying           | SI   |                         | Género de la persona                                                                              |
| observacion            | character varying           | SI   |                         | Observación, información relevante no definida en los campos establecidos referentes a la persona |

### Tabla: refresh_tokens

| Columna    | Tipo de Dato                | Nulo | Valor por Defecto | Comentario                                                     |
| ---------- | --------------------------- | ---- | ----------------- | -------------------------------------------------------------- |
| id         | character varying           | NO   |                   | Clave primaria de la tabla RefreshToken                        |
| grant_id   | character varying           | NO   |                   | Id de usuario al que se le asignó el token generado            |
| iat        | timestamp without time zone | NO   |                   | Fecha de creación de token                                     |
| expires_at | timestamp without time zone | NO   |                   | Fecha expiración de token                                      |
| is_revoked | boolean                     | NO   |                   | Estado de token, valor booleano para revocar el token generado |
| data       | jsonb                       | NO   |                   | Información del token                                          |

### Tabla: roles

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                             |
| ---------------------- | --------------------------- | ---- | ------------------ | ------------------------------------------------------ |
| \_estado               | character varying           | NO   |                    | Estado del registro                                    |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                            |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                     |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                      |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación             |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación               |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del rol                                   |
| rol                    | character varying           | NO   |                    | Rol definido                                           |
| nombre                 | character varying           | NO   |                    | Nombre de rol                                          |
| descripcion            | character varying           | NO   |                    | Descripción de rol                                     |
| idSuperior             | character varying           | SI   |                    | Define la dependencia que tiene el rol respecto a otro |

### Tabla: usuarios

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                                  |
| ---------------------- | --------------------------- | ---- | ------------------ | ----------------------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                                         |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                                 |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro                          |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                                           |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación                  |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación                    |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del usuario                                    |
| usuario                | character varying           | NO   |                    | nombre de usuario, usualmente carnet de identidad           |
| contrasena             | character varying           | NO   |                    | contraseña del usuario                                      |
| ciudadania_digital     | boolean                     | NO   | false              | índica si el usuario tiene habilitada la ciudadanía digital |
| correo_electronico     | character varying           | SI   |                    | correo electrónico del usuario                              |
| intentos               | integer                     | NO   | 0                  | número de intentos de inicio de sesión fallidos             |
| codigo_desbloqueo      | character varying           | SI   |                    | código de desbloqueo de la cuenta de usuario                |
| codigo_recuperacion    | character varying           | SI   |                    | código de recuperación de la cuenta de usuario              |
| codigo_transaccion     | character varying           | SI   |                    | código de transacción de la cuenta de usuario               |
| codigo_activacion      | character varying           | SI   |                    | código de activación de la cuenta de usuario                |
| fecha_bloqueo          | timestamp without time zone | SI   |                    | fecha de bloqueo de la cuenta de usuario                    |
| id_persona             | uuid                        | NO   |                    | clave foránea que referencia la tabla de Personas           |

### Tabla: usuarios_roles

| Columna                | Tipo de Dato                | Nulo | Valor por Defecto  | Comentario                                     |
| ---------------------- | --------------------------- | ---- | ------------------ | ---------------------------------------------- |
| \_estado               | character varying           | NO   |                    | Estado del registro                            |
| \_transaccion          | character varying           | NO   |                    | Tipo de operación ejecutada                    |
| \_usuario_creacion     | uuid                        | NO   |                    | Id de usuario que creó el registro             |
| \_fecha_creacion       | timestamp without time zone | NO   | now()              | Fecha de creación                              |
| \_usuario_modificacion | uuid                        | SI   |                    | Id de usuario que realizó una modificación     |
| \_fecha_modificacion   | timestamp without time zone | SI   | now()              | Fecha en que se realizó una modificación       |
| id                     | uuid                        | NO   | uuid_generate_v4() | Código único del usuario-rol                   |
| id_rol                 | uuid                        | NO   |                    | Clave foránea que referencia la tabla de roles |
| id_usuario             | uuid                        | NO   |                    | Clave foránea que referencia la tabla usuarios |
| id_entidad             | uuid                        | SI   |                    | Id referencial de la tabla entidad             |
