> <p><a href="./README.md">Documentación </a> / Permisos </p>

# Proyecto de Plataforma de trámites de certificación - PERMISOS

El proyecto actualmente cuenta con roles y permisos

#### Roles

- ADMINISTRADOR
- ADMINISTRADOR PLATAFORMA
- ADMINISTRADOR ENTIDAD
- ADMINISTRADOR UNIDAD
- SOLICITANTE
- OPERADOR
- SUPERVISOR

#### RUTAS sin autenticación

| verbo | ruta                 | descripción                                 |
| ----- | -------------------- | ------------------------------------------- |
| GET   | /estado              | Verificar el estado de la aplicación        |
| POST  | /auth                | Autenticación usuario y contraseña          |
| GET   | /ciudadania-auth     | Autenticación con Ciudadanía Digital        |
| GET   | /ciudadania-callback | Ruta para redirección de Ciudadanía Digital |

#### RUTAS con autenticación (acciones sobre la misma cuenta)

| VERBO | ruta                    | descripción                                |
| ----- | ----------------------- | ------------------------------------------ |
| GET   | /usuarios/cuenta/perfil | Obtener información del perfil autenticado |

#### Rutas con autenticación (configuraciones y paramétricas)

| verbo  | ruta                               | descripción                               |
| ------ | ---------------------------------- | ----------------------------------------- |
| GET    | /parametros/:grupo/listado         | Obtener paramétricas por grupo            |
| GET    | /autorizacion/permisos             | Lista políticas de permisos para frontend |
| POST   | /autenticacion/token\*             | Obtener un nuevo access token             |
| GET    | /autenticacion/logout\*            | Cierre de sesión                          |
| DELETE | /autenticacion/:id/refresh-token\* | Eliminar un refresh token                 |

#### Rutas con autenticación (específicas por rol)

```
ROLES
ADM -> ADMINISTRADOR
ADM-PLAT -> ADMINISTRADOR PLATAFORMA
ADM-ENT -> ADMINISTRADOR ENTIDAD
ADM-UNI -> ADMINISTRADOR UNIDAD
SOL -> SOLICITANTE
OPE -> OPERADOR
SUP -> SUPERVISOR
```

| ruta/roles                                                           | ADM | ADM-PLAT | ADM ENT | ADM UNI |
| -------------------------------------------------------------------- | --- | -------- | ------- | ------- |
| GET /api/autorizacion/roles                                          | x   | x        | x       | x       |
| POST /api/usuarios/administrador-plataforma                          | x   |          |         |         |
| PATCH /api/usuarios/:id/administrador-plataforma                     | x   |          |         |         |
| PATCH /api/usuarios/:idUsuario/administrador-plataforma/activacion   | x   |          |         |         |
| PATCH /api/usuarios/:idUsuario/administrador-plataforma/inactivacion | x   |          |         |         |
| GET POST /api/usuarios                                               | x   | x        | x       | x       |
| PATCH /api/usuarios/:id                                              |     | x        | x       | x       |
| POST /api/usuarios/cuenta/ciudadania                                 | x   | x        | x       | x       |
| PATCH /api/usuarios/:id/activacion                                   |     | x        | x       | x       |
| PATCH /api/usuarios/:id/inactivacion                                 |     | x        | x       | x       |
| PATCH /api/usuarios/:id/restauracion                                 | x   | x        | x       | x       |
| GET /api/usuarios/grupos/:idGrupo/excluidos                          |     |          |         | x       |
| POST /api/usuarios/contrastar                                        | x   | x        | x       | x       |
| PATCH /api/usuarios/:id/inactivacion/:idEntidad                      | x   | x        | x       | x       |
| PATCH /api/usuarios/:id/activacion/:idEntidad                        | x   | x        | x       | x       |
| GET /api/entidades                                                   |     | x        | x       |         |
| GET POST /api/entidades                                              |     |          |         | x       |
| DELETE /api/entidades/:idEntidad                                     |     | x        | x       |         |
| PATCH DELETE /api/entidades/:idEntidad                               |     |          |         | x       |
| PATCH /api/entidades/:idEntidad/activar                              |     | x        | x       | x       |
| PATCH /api/entidades/:idEntidad/inactivar                            |     | x        | x       | x       |
| POST /api/entidades/unidad                                           |     |          | x       |         |
| PATCH /api/entidades/:idEntidad/unidad                               |     |          | x       |         |
| GET /api/entidades/:idEntidad/imagenes                               |     |          | x       |         |
| GET /api/entidades/:idEntidad/raiz                                   |     |          |         | x       |
| GET POST /api/entidades/pago/configuracion                           |     |          |         | x       |
| PATCH /api/entidades/pago/activar-estado                             |     |          |         | x       |
| PATCH /api/entidades/pago/inactivar-estado                           |     |          |         | x       |
| GET /api/catalogo-entidades                                          |     | x        |         |         |
| POST /api/catalogo-entidades/sincronizar                             |     | x        |         |         |
| POST /api/catalogo-entidades/habilitar                               |     | x        |         |         |
| GET /api/dashboard/entidad                                           |     |          | x       | x       |

| ruta/roles                                                                             | ADM UNI | SOL | OPE | SUP |
| -------------------------------------------------------------------------------------- | ------- | --- | --- | --- |
| GET /api/entidades/listado/entidades                                                   |         | x   | x   | x   |
| GET /api/entidades/:idEntidad/unidades                                                 |         | x   |     |     |
| PATCH /api/entidades/:idEntidad/unidades                                               |         |     |     | x   |
| GET POST /api/credenciales                                                             | x       |     |     |     |
| GET /api/credenciales/listar                                                           | x       |     |     |     |
| GET PATCH /api/credenciales/:idCredencial                                              | x       |     |     |     |
| POST /api/credenciales/certificado                                                     | x       |     |     |     |
| PATCH /api/credenciales/certificado/:idCredencial                                      | x       |     |     |     |
| PATCH /api/credenciales/:idCredencial/publicar                                         | x       |     |     |     |
| PATCH /api/credenciales/:idCredencial/despublicar                                      | x       |     |     |     |
| PATCH /api/credenciales/:idCredencial/borrar                                           | x       |     |     |     |
| GET POST /api/peticiones                                                               | x       |     |     |     |
| POST /api/peticiones/ejecutar                                                          | x       |     |     |     |
| POST /api/peticiones/evaluar                                                           | x       |     |     |     |
| GET PATCH /api/peticiones/:idPeticion                                                  | x       |     |     |     |
| PATCH /api/peticiones/:idPeticion/publicar                                             | x       |     |     |     |
| PATCH /api/peticiones/:idPeticion/despublicar                                          | x       |     |     |     |
| PATCH /api/peticiones/:idPeticion/borrar                                               | x       |     |     |     |
| GET /api/peticiones/:id/ejecutar                                                       | x       |     |     |     |
| GET POST /api/archivos                                                                 | x       |     |     |     |
| GET PATCH DELETE /api/archivos/:idArchivo                                              | x       |     |     |     |
| GET /api/archivos/:idArchivo                                                           |         | x   | x   |     |
| GET /api/archivos/:idArchivo/clonar                                                    | x       |     |     |     |
| GET /api/archivos/solicitante/:idArchivo                                               |         | x   |     |     |
| GET POST /api/formularios                                                              | x       |     |     |     |
| GET /api/formularios/listar                                                            | x       |     |     |     |
| GET PATCH DELETE /api/formularios/:idFormulario                                        | x       |     |     |     |
| PATCH /api/formularios/:idFormulario/cuerpo                                            | x       |     |     |     |
| PATCH /api/formularios/:idFormulario/publicar                                          | x       |     |     |     |
| PATCH /api/formularios/:idFormulario/despublicar                                       | x       |     |     |     |
| POST /api/formularios/:idFormulario/clonar                                             | x       |     |     |     |
| POST /api/formularios/:idFormulario/versionar                                          | x       |     |     |     |
| POST /api/formularios/crear-objeto                                                     | x       |     |     |     |
| GET /api/formularios/objetos/listar                                                    | x       |     |     |     |
| PATCH /api/formularios/objeto/:idObjeto/activar                                        | x       |     |     |     |
| PATCH /api/formularios/objeto/:idObjeto/inactivar                                      | x       |     |     |     |
| GET /api/formularios/campos/listar                                                     | x       |     |     |     |
| GET /api/formularios/:idFormulario/versiones                                           | x       |     |     |     |
| GET /api/formularios/obtener/lista-iconos/google                                       | x       |     |     |     |
| GET /api/formularios/:codigoFormulario/ultima-version                                  | x       |     |     |     |
| PATCH /api/formularios/:idFormulario/validar                                           | x       |     |     |     |
| GET /api/formularios/:idFormulario/campos/listar                                       | x       |     |     |     |
| PATCH GET /api/formularios/:idFormulario/vista-pdf                                     | x       |     |     |     |
| POST /api/form-peticiones/:id/opciones                                                 | x       | x   | x   |     |
| POST /api/form-peticiones/:id/ejecutar                                                 | x       | x   | x   |     |
| POST /api/catalogo-tramites/sincronizar                                                | x       |     |     |     |
| GET /api/catalogo-tramites                                                             | x       |     |     |     |
| POST /api/catalogo-tramites/habilitar                                                  | x       |     |     |     |
| GET POST /api/tramites                                                                 | x       |     |     |     |
| GET /api/tramites/listar                                                               | x       |     |     |     |
| PATCH /api/tramites/:idTramite/homologar                                               | x       |     |     |     |
| PATCH /api/tramites/:idTramite/configurar                                              | x       |     |     |     |
| GET PATCH /api/tramites/:idTramite                                                     | x       |     |     |     |
| PATCH /api/tramites/:idTramite/publicar                                                | x       |     |     |     |
| PATCH /api/tramites/:idTramite/despublicar                                             | x       |     |     |     |
| PATCH /api/tramites/:idTramite/borrar                                                  | x       |     |     |     |
| GET /api/tramites/:idTramite/flujos                                                    | x       |     |     |     |
| GET /api/tramites/disponibles/plataforma                                               |         | x   |     |     |
| GET POST /api/grupos                                                                   | x       |     |     |     |
| GET /api/grupos/:idGrupo/usuario-rol                                                   |         |     |     | x   |
| GET /api/grupos/listar/todos                                                           | x       |     |     |     |
| GET PATCH /api/grupos/:idGrupo                                                         | x       |     |     |     |
| GET /api/grupos/:idGrupo/usuarios                                                      | x       |     |     |     |
| POST /api/grupos/:idGrupo/asignacion                                                   | x       |     |     |     |
| PATCH /api/grupos/:idGrupoUsuario/desasignacion                                        | x       |     |     |     |
| PATCH /api/grupos/:idGrupo/publicar                                                    | x       |     |     |     |
| PATCH /api/grupos/:idGrupo/despublicar                                                 | x       |     |     |     |
| PATCH /api/grupos/:idGrupo/borrar                                                      | x       |     |     |     |
| GET /api/grupos/nombre/:nombreGrupo                                                    | x       |     |     |     |
| GET POST /api/flujos                                                                   | x       |     |     |     |
| PATCH GET /api/flujos/:idFlujo                                                         | x       |     |     |     |
| GET /api/flujos/:idFlujo/versiones                                                     | x       |     |     |     |
| POST /api/flujos/:idFlujo/clonar                                                       | x       |     |     |     |
| POST /api/flujos/:idFlujo/versionar                                                    | x       |     |     |     |
| PATCH /api/flujos/:idFlujo/publicar                                                    | x       |     |     |     |
| PATCH /api/flujos/:idFlujo/despublicar                                                 | x       |     |     |     |
| PATCH /api/flujos/:idFlujo/validar                                                     | x       |     |     |     |
| PATCH /api/flujos/:idFlujo/borrar                                                      | x       |     |     |     |
| PATCH /api/flujos/:idFlujo/guardar                                                     | x       |     |     |     |
| GET /api/flujos/nodos/:idNodo                                                          | x       |     |     |     |
| GET /api/flujos/campos/:idNodo                                                         | x       |     |     |     |
| POST /api/flujos/campos                                                                | x       |     |     |     |
| GET /api/flujos/:idFormulario/campos                                                   | x       |     |     |     |
| GET /api/flujos/:idNodo/siguientes                                                     | x       |     |     |     |
| GET /api/flujos/:idNodo/anteriores                                                     | x       |     |     |     |
| GET /api/flujos/nodos/:idNodo/conexion-valida                                          | x       |     |     |     |
| GET /api/flujos/:idTramite/ultima-version                                              | x       |     |     |     |
| GET POST /api/nodos/:idFlujo                                                           | x       |     |     |     |
| GET /api/nodos/:idNodo/configuracion                                                   | x       |     |     |     |
| PATCH /api/nodos/:id/inactivacion                                                      | x       |     |     |     |
| PATCH /api/nodos/:idNodo                                                               | x       |     |     |     |
| POST /api/conexiones/:idNodo                                                           | x       |     |     |     |
| PATCH /api/conexiones/:id/inactivacion                                                 | x       |     |     |     |
| POST /api/tramites-certificaciones/:idTramite                                          | x       | x   |     |     |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/reasignar                  |         |     |     | x   |
| GET /api/tramites-certificaciones/seguimiento                                          |         |     |     | x   |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/paso-actual                  | x       | x   | x   | x   |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/paso-detalle/:idTramitePaso  | x       | x   | x   | x   |
| GET /api/tramites-certificaciones/listar/:idTramite                                    |         |     |     | x   |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/eliminar                   |         | x   |     |     |
| POST /api/tramites-certificaciones/:idTramiteCertificacion/guardar-detalle             | x       | x   | x   | x   |
| POST /api/tramites-certificaciones/:idTramiteCertificacion/guardar-temporal            | x       | x   | x   | x   |
| POST /api/tramites-certificaciones/:idTramiteCertificacion/ejecutar-accion             | x       | x   | x   | x   |
| POST /api/tramites-certificaciones/:idTramiteCertificacion/aprobar                     | x       | x   | x   | x   |
| GET /api/tramites-certificaciones/mis-tramites/solicitante                             |         | x   |     |     |
| GET /api/tramites-certificaciones/mis-tramites/bandejas                                |         | x   | x   | x   |
| GET /api/tramites-certificaciones/tramites/pendientes                                  |         | x   | x   |     |
| GET /api/tramites-certificaciones/tramites/solicitudes                                 |         | x   | x   |     |
| GET /api/tramites-certificaciones/tramites/concluidos                                  |         | x   | x   |     |
| GET /api/tramites-certificaciones/tramites/rechazados                                  |         | x   | x   |     |
| GET /api/tramites-certificaciones/tramites/fallidos                                    |         |     |     | x   |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/reclamar-paso              |         |     | x   | x   |
| GET /api/tramites-certificaciones/obtener-recorrido/:idTramiteCertificacion            |         | x   | x   | x   |
| POST /api/tramites-certificaciones/:idTramiteCertificacion/pagar                       |         | x   |     |     |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/continuar-pago-exitoso     |         | x   |     |     |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/estado-pago                  | x       | x   |     |     |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/verificar-estado-pago        | x       | x   |     |     |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/ver-certificados-pdf         |         | x   | x   | x   |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/bitacoras                    |         | x   | x   | x   |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/formularios                  |         | x   | x   | x   |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/formulario-pdf               | x       | x   | x   | x   |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/firmar                     | x       | x   | x   | x   |
| PATCH /api/tramite-pasos/:idTramitePaso/estado-custom                                  |         | x   | x   |     |
| GET /api/tramite-pasos/:idTramitePaso/obtener-paso-pdf                                 |         | x   | x   | x   |
| POST /api/tramite-pasos/tramite/respaldo                                               |         | x   | x   |     |
| GET PATCH /api/tramite-pasos/:idTramitePaso/adjuntos                                   | x       | x   | x   |     |
| GET /api/tramite-pasos/:idTramitePaso/pdf                                              | x       | x   | x   |     |
| GET /api/tramite-pasos/:idTramitePaso/detalle-liquidacion                              | x       | x   | x   |     |
| GET PATCH /api/archivos/paso-tramite/:idTramitePaso/adjuntos                           |         | x   | x   | x   |
| POST /api/tramites-certificaciones/reintentar/paso                                     |         |     |     | x   |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/pasos-formulario             |         |     | x   |     |
| POST /api/tramites-certificaciones/:idTramiteCertificacion/guardar/temporal            |         | x   | x   | x   |
| GET /api/unidades                                                                      |         | x   |     |     |
| GET /api/tramites/listado/tramites/:idEntidad                                          |         | x   |     |     |
| GET /api/flujos/tramite/:idTramite                                                     |         | x   |     |     |
| POST /api/flujos/:idFlujo/exportar                                                     | x       |     |     |     |
| POST /api/flujos/importar                                                              | x       |     |     |     |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/observaciones                | x       | x   | x   | x   |
| GET /api/tramites-certificaciones/solicitudes                                          |         | x   | x   | x   |
| GET /api/tramites-certificaciones/:idTramiteCertificacion/info                         |         |     |     | x   |
| GET /api/tramite-pasos/obtener-pasos-info/:idTramitePaso                               |         |     |     | x   |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/liberar-ultimo-paso        |         |     |     | x   |
| GET /api/tramite-pasos/:idTramitePaso/obtener-info-pago                                | x       | x   | x   |     |
| GET /api/tramite-pasos/:idTramitePaso/certificado-pdf                                  | x       | x   |     |     |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/derivar-siguiente-paso     |         |     |     | x   |
| PATCH /api/tramites-certificaciones/:idTramiteCertificacion/forzar-paso/:idTramitePaso |         |     |     | x   |
| GET /api/dashboard/operador                                                            |         |     | x   |     |
| GET /api/dashboard/supervisor                                                          |         |     |     | x   |
| POST /api/tramites-certificaciones/:idTramiteCertificacion/ejecutar                    |         | x   |     |     |

#### Permisos - Formato Casbin

```
p, ADMINISTRADOR, /api/autorizacion/roles, GET
p, ADMINISTRADOR PLATAFORMA, /api/autorizacion/roles, GET
p, ADMINISTRADOR ENTIDAD, /api/autorizacion/roles, GET
p, ADMINISTRADOR UNIDAD, /api/autorizacion/roles, GET
p, ADMINISTRADOR, /api/usuarios/administrador-plataforma, POST
p, ADMINISTRADOR, /api/usuarios/:id/administrador-plataforma, PATCH
p, ADMINISTRADOR, /api/usuarios/:idUsuario/administrador-plataforma/activacion, PATCH
p, ADMINISTRADOR, /api/usuarios/:idUsuario/administrador-plataforma/inactivacion, PATCH
p, ADMINISTRADOR, /api/usuarios, GET|POST
p, ADMINISTRADOR PLATAFORMA, /api/usuarios, GET|POST
p, ADMINISTRADOR ENTIDAD, /api/usuarios, GET|POST
p, ADMINISTRADOR UNIDAD, /api/usuarios, GET|POST
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/:id, PATCH
p, ADMINISTRADOR ENTIDAD, /api/usuarios/:id, PATCH
p, ADMINISTRADOR UNIDAD, /api/usuarios/:id, PATCH
p, ADMINISTRADOR, /api/usuarios/cuenta/ciudadania, POST
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/cuenta/ciudadania, POST
p, ADMINISTRADOR ENTIDAD, /api/usuarios/cuenta/ciudadania, POST
p, ADMINISTRADOR UNIDAD, /api/usuarios/cuenta/ciudadania, POST
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/:id/activacion, PATCH
p, ADMINISTRADOR ENTIDAD, /api/usuarios/:id/activacion, PATCH
p, ADMINISTRADOR UNIDAD, /api/usuarios/:id/activacion, PATCH
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/:id/inactivacion, PATCH
p, ADMINISTRADOR ENTIDAD, /api/usuarios/:id/inactivacion, PATCH
p, ADMINISTRADOR UNIDAD, /api/usuarios/:id/inactivacion, PATCH
p, ADMINISTRADOR, /api/usuarios/:id/restauracion, PATCH
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/:id/restauracion, PATCH
p, ADMINISTRADOR ENTIDAD, /api/usuarios/:id/restauracion, PATCH
p, ADMINISTRADOR UNIDAD, /api/usuarios/:id/restauracion, PATCH
p, ADMINISTRADOR UNIDAD, /api/usuarios/grupos/:idGrupo/excluidos, GET
p, \*, /api/parametros/:grupo/listado, GET
p, \*, /api/autorizacion/permisos, GET
p, \*, /api/usuarios/cuenta/perfil, GET
p, ADMINISTRADOR, /api/usuarios/contrastar, POST
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/contrastar, POST
p, ADMINISTRADOR ENTIDAD, /api/usuarios/contrastar, POST
p, ADMINISTRADOR UNIDAD, /api/usuarios/contrastar, POST
p, ADMINISTRADOR, /api/usuarios/:id/inactivacion/:idEntidad, PATCH
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/:id/inactivacion/:idEntidad, PATCH
p, ADMINISTRADOR ENTIDAD, /api/usuarios/:id/inactivacion/:idEntidad, PATCH
p, ADMINISTRADOR UNIDAD, /api/usuarios/:id/inactivacion/:idEntidad, PATCH
p, ADMINISTRADOR, /api/usuarios/:id/activacion/:idEntidad, PATCH
p, ADMINISTRADOR PLATAFORMA, /api/usuarios/:id/activacion/:idEntidad, PATCH
p, ADMINISTRADOR ENTIDAD, /api/usuarios/:id/activacion/:idEntidad, PATCH
p, ADMINISTRADOR UNIDAD, /api/usuarios/:id/activacion/:idEntidad, PATCH
p, ADMINISTRADOR PLATAFORMA, /api/entidades, GET
p, ADMINISTRADOR ENTIDAD, /api/entidades, GET
p, ADMINISTRADOR UNIDAD, /api/entidades, GET|POST
p, ADMINISTRADOR PLATAFORMA, /api/entidades/:idEntidad, DELETE
p, ADMINISTRADOR ENTIDAD, /api/entidades/:idEntidad, DELETE
p, ADMINISTRADOR UNIDAD, /api/entidades/:idEntidad, PATCH|DELETE
p, ADMINISTRADOR PLATAFORMA, /api/entidades/:idEntidad/activar, PATCH
p, ADMINISTRADOR ENTIDAD, /api/entidades/:idEntidad/activar, PATCH
p, ADMINISTRADOR UNIDAD, /api/entidades/:idEntidad/activar, PATCH
p, ADMINISTRADOR PLATAFORMA, /api/entidades/:idEntidad/inactivar, PATCH
p, ADMINISTRADOR ENTIDAD, /api/entidades/:idEntidad/inactivar, PATCH
p, ADMINISTRADOR UNIDAD, /api/entidades/:idEntidad/inactivar, PATCH
p, ADMINISTRADOR ENTIDAD, /api/entidades/unidad, POST
p, ADMINISTRADOR ENTIDAD, /api/entidades/:idEntidad/unidad, PATCH
p, ADMINISTRADOR ENTIDAD, /api/entidades/:idEntidad/imagenes, GET
p, SOLICITANTE, /api/entidades/listado/entidades, GET
p, OPERADOR, /api/entidades/listado/entidades, GET
p, SUPERVISOR, /api/entidades/listado/entidades, GET
p, SOLICITANTE, /api/entidades/:idEntidad/unidades, GET
p, SUPERVISOR, /api/entidades/:idEntidad/unidades, PATCH
p, ADMINISTRADOR UNIDAD, /api/entidades/:idEntidad/raiz, GET
p, ADMINISTRADOR UNIDAD, /api/entidades/pago/configuracion, GET|POST
p, ADMINISTRADOR UNIDAD, /api/entidades/pago/activar-estado, PATCH
p, ADMINISTRADOR UNIDAD, /api/entidades/pago/inactivar-estado, PATCH
p, ADMINISTRADOR PLATAFORMA, /api/catalogo-entidades, GET
p, ADMINISTRADOR PLATAFORMA, /api/catalogo-entidades/sincronizar, POST
p, ADMINISTRADOR PLATAFORMA, /api/catalogo-entidades/habilitar, POST
p, ADMINISTRADOR UNIDAD, /api/credenciales, GET|POST
p, ADMINISTRADOR UNIDAD, /api/credenciales/listar, GET
p, ADMINISTRADOR UNIDAD, /api/credenciales/:idCredencial, GET|PATCH
p, ADMINISTRADOR UNIDAD, /api/credenciales/certificado, POST
p, ADMINISTRADOR UNIDAD, /api/credenciales/certificado/:idCredencial, PATCH
p, ADMINISTRADOR UNIDAD, /api/credenciales/:idCredencial/publicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/credenciales/:idCredencial/despublicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/credenciales/:idCredencial/borrar, PATCH
p, ADMINISTRADOR UNIDAD, /api/peticiones, GET|POST
p, ADMINISTRADOR UNIDAD, /api/peticiones/ejecutar, POST
p, ADMINISTRADOR UNIDAD, /api/peticiones/evaluar, POST
p, ADMINISTRADOR UNIDAD, /api/peticiones/:idPeticion, GET|PATCH
p, ADMINISTRADOR UNIDAD, /api/peticiones/:idPeticion/publicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/peticiones/:idPeticion/despublicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/peticiones/:idPeticion/borrar, PATCH
p, ADMINISTRADOR UNIDAD, /api/peticiones/:id/ejecutar, GET
p, ADMINISTRADOR UNIDAD, /api/archivos, GET|POST
p, ADMINISTRADOR UNIDAD, /api/archivos/:idArchivo, GET|PATCH|DELETE
p, SOLICITANTE, /api/archivos/:idArchivo, GET
p, OPERADOR, /api/archivos/:idArchivo, GET
p, ADMINISTRADOR UNIDAD, /api/archivos/:idArchivo/clonar, GET
p, SOLICITANTE, /api/archivos/solicitante/:idArchivo, GET
p, ADMINISTRADOR UNIDAD, /api/formularios, GET|POST
p, ADMINISTRADOR UNIDAD, /api/formularios/listar, GET
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario, GET|PATCH|DELETE
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/cuerpo, PATCH
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/publicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/despublicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/clonar, POST
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/versionar, POST
p, ADMINISTRADOR UNIDAD, /api/formularios/crear-objeto, POST
p, ADMINISTRADOR UNIDAD, /api/formularios/objetos/listar, GET
p, ADMINISTRADOR UNIDAD, /api/formularios/objeto/:idObjeto/activar, PATCH
p, ADMINISTRADOR UNIDAD, /api/formularios/objeto/:idObjeto/inactivar, PATCH
p, ADMINISTRADOR UNIDAD, /api/formularios/campos/listar, GET
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/versiones, GET
p, ADMINISTRADOR UNIDAD, /api/formularios/obtener/lista-iconos/google, GET
p, ADMINISTRADOR UNIDAD, /api/formularios/:codigoFormulario/ultima-version, GET
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/validar, PATCH
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/campos/listar, GET
p, ADMINISTRADOR UNIDAD, /api/formularios/:idFormulario/vista-pdf, PATCH|GET
p, ADMINISTRADOR UNIDAD, /api/form-peticiones/:id/opciones, POST
p, SOLICITANTE, /api/form-peticiones/:id/opciones, POST
p, OPERADOR, /api/form-peticiones/:id/opciones, POST
p, ADMINISTRADOR UNIDAD, /api/form-peticiones/:id/ejecutar, POST
p, SOLICITANTE, /api/form-peticiones/:id/ejecutar, POST
p, OPERADOR, /api/form-peticiones/:id/ejecutar, POST
p, ADMINISTRADOR UNIDAD, /api/catalogo-tramites/sincronizar, POST
p, ADMINISTRADOR UNIDAD, /api/catalogo-tramites, GET
p, ADMINISTRADOR UNIDAD, /api/catalogo-tramites/habilitar, POST
p, ADMINISTRADOR UNIDAD, /api/tramites, GET|POST
p, ADMINISTRADOR UNIDAD, /api/tramites/listar, GET
p, ADMINISTRADOR UNIDAD, /api/tramites/:idTramite/homologar, PATCH
p, ADMINISTRADOR UNIDAD, /api/tramites/:idTramite/configurar, PATCH
p, ADMINISTRADOR UNIDAD, /api/tramites/:idTramite, GET|PATCH
p, ADMINISTRADOR UNIDAD, /api/tramites/:idTramite/publicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/tramites/:idTramite/despublicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/tramites/:idTramite/borrar, PATCH
p, ADMINISTRADOR UNIDAD, /api/tramites/:idTramite/flujos, GET
p, SOLICITANTE, /api/tramites/disponibles/plataforma, GET
p, ADMINISTRADOR UNIDAD, /api/grupos, GET|POST
p, SUPERVISOR, /api/grupos/:idGrupo/usuario-rol, GET
p, ADMINISTRADOR UNIDAD, /api/grupos/listar/todos, GET
p, ADMINISTRADOR UNIDAD, /api/grupos/:idGrupo, GET|PATCH
p, ADMINISTRADOR UNIDAD, /api/grupos/:idGrupo/usuarios, GET
p, ADMINISTRADOR UNIDAD, /api/grupos/:idGrupo/asignacion, POST
p, ADMINISTRADOR UNIDAD, /api/grupos/:idGrupoUsuario/desasignacion, PATCH
p, ADMINISTRADOR UNIDAD, /api/grupos/:idGrupo/publicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/grupos/:idGrupo/despublicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/grupos/:idGrupo/borrar, PATCH
p, ADMINISTRADOR UNIDAD, /api/grupos/nombre/:nombreGrupo, GET
p, ADMINISTRADOR UNIDAD, /api/flujos, GET|POST
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo, PATCH|GET
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/versiones, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/clonar, POST
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/versionar, POST
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/publicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/despublicar, PATCH
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/validar, PATCH
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/borrar, PATCH
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/guardar, PATCH
p, ADMINISTRADOR UNIDAD, /api/flujos/nodos/:idNodo, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/campos/:idNodo, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/campos, POST
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFormulario/campos, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/:idNodo/siguientes, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/:idNodo/anteriores, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/nodos/:idNodo/conexion-valida, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/:idTramite/ultima-version, GET
p, ADMINISTRADOR UNIDAD, /api/nodos/:idFlujo, GET|POST
p, ADMINISTRADOR UNIDAD, /api/nodos/:idNodo/configuracion, GET
p, ADMINISTRADOR UNIDAD, /api/nodos/:id/inactivacion, PATCH
p, ADMINISTRADOR UNIDAD, /api/nodos/:idNodo, PATCH
p, ADMINISTRADOR UNIDAD, /api/conexiones/:idNodo, POST
p, ADMINISTRADOR UNIDAD, /api/conexiones/:id/inactivacion, PATCH
p, SOLICITANTE, /api/tramites-certificaciones/:idTramite, POST
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramite, POST
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/reasignar, PATCH
p, SUPERVISOR, /api/tramites-certificaciones/seguimiento, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/paso-actual, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/paso-actual, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/paso-actual, GET
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/paso-actual, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/paso-detalle/:idTramitePaso, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/paso-detalle/:idTramitePaso, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/paso-detalle/:idTramitePaso, GET
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/paso-detalle/:idTramitePaso, GET
p, SUPERVISOR, /api/tramites-certificaciones/listar/:idTramite, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/eliminar, PATCH
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-detalle, POST
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-detalle, POST
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-detalle, POST
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-detalle, POST
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-temporal, POST
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-temporal, POST
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-temporal, POST
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/guardar-temporal, POST
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/ejecutar-accion, POST
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/ejecutar-accion, POST
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/ejecutar-accion, POST
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/ejecutar-accion, POST
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/aprobar, POST
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/aprobar, POST
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/aprobar, POST
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/aprobar, POST
p, SOLICITANTE, /api/tramites-certificaciones/mis-tramites/solicitante, GET
p, SOLICITANTE, /api/tramites-certificaciones/mis-tramites/bandejas, GET
p, OPERADOR, /api/tramites-certificaciones/mis-tramites/bandejas, GET
p, SUPERVISOR, /api/tramites-certificaciones/mis-tramites/bandejas, GET
p, OPERADOR, /api/tramites-certificaciones/tramites/pendientes, GET
p, SOLICITANTE, /api/tramites-certificaciones/tramites/pendientes, GET
p, OPERADOR, /api/tramites-certificaciones/tramites/solicitudes, GET
p, SOLICITANTE, /api/tramites-certificaciones/tramites/solicitudes, GET
p, OPERADOR, /api/tramites-certificaciones/tramites/concluidos, GET
p, SOLICITANTE, /api/tramites-certificaciones/tramites/concluidos, GET
p, OPERADOR, /api/tramites-certificaciones/tramites/rechazados, GET
p, SOLICITANTE, /api/tramites-certificaciones/tramites/rechazados, GET
p, SUPERVISOR, /api/tramites-certificaciones/tramites/fallidos, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/reclamar-paso, PATCH
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/reclamar-paso, PATCH
p, OPERADOR, /api/tramites-certificaciones/obtener-recorrido/:idTramiteCertificacion, GET
p, SOLICITANTE, /api/tramites-certificaciones/obtener-recorrido/:idTramiteCertificacion, GET
p, SUPERVISOR, /api/tramites-certificaciones/obtener-recorrido/:idTramiteCertificacion, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/pagar, POST
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/continuar-pago-exitoso, PATCH
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/estado-pago, GET
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/estado-pago, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/verificar-estado-pago, GET
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/verificar-estado-pago, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/ver-certificados-pdf, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/ver-certificados-pdf, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/ver-certificados-pdf, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/bitacoras, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/bitacoras, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/bitacoras, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/formularios, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/formularios, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/formularios, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/formulario-pdf, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/formulario-pdf, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/formulario-pdf, GET
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/formulario-pdf, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/firmar, PATCH
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/firmar, PATCH
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/firmar, PATCH
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/firmar, PATCH
p, OPERADOR, /api/tramite-pasos/:idTramitePaso/estado-custom, PATCH
p, SOLICITANTE, /api/tramite-pasos/:idTramitePaso/estado-custom, PATCH
p, SOLICITANTE, /api/tramite-pasos/:idTramitePaso/obtener-paso-pdf, GET
p, OPERADOR, /api/tramite-pasos/:idTramitePaso/obtener-paso-pdf, GET
p, SUPERVISOR, /api/tramite-pasos/:idTramitePaso/obtener-paso-pdf, GET
p, OPERADOR, /api/tramite-pasos/tramite/respaldo, POST
p, SOLICITANTE, /api/tramite-pasos/tramite/respaldo, POST
p, OPERADOR, /api/tramite-pasos/:idTramitePaso/adjuntos, GET|PATCH
p, SOLICITANTE, /api/tramite-pasos/:idTramitePaso/adjuntos, GET|PATCH
p, ADMINISTRADOR UNIDAD, /api/tramite-pasos/:idTramitePaso/adjuntos, GET|PATCH
p, OPERADOR, /api/tramite-pasos/:idTramitePaso/pdf, GET
p, SOLICITANTE, /api/tramite-pasos/:idTramitePaso/pdf, GET
p, ADMINISTRADOR UNIDAD, /api/tramite-pasos/:idTramitePaso/pdf, GET
p, OPERADOR, /api/tramite-pasos/:idTramitePaso/detalle-liquidacion, GET
p, SOLICITANTE, /api/tramite-pasos/:idTramitePaso/detalle-liquidacion, GET
p, ADMINISTRADOR UNIDAD, /api/tramite-pasos/:idTramitePaso/detalle-liquidacion, GET
p, OPERADOR, /api/archivos/paso-tramite/:idTramitePaso/adjuntos, GET|PATCH
p, SOLICITANTE, /api/archivos/paso-tramite/:idTramitePaso/adjuntos, GET|PATCH
p, SUPERVISOR, /api/archivos/paso-tramite/:idTramitePaso/adjuntos, GET|PATCH
p, SUPERVISOR, /api/tramites-certificaciones/reintentar/paso, POST
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/pasos-formulario, GET
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/guardar/temporal, POST
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/guardar/temporal, POST
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/guardar/temporal, POST
p, SOLICITANTE, /api/unidades, GET
p, SOLICITANTE, /api/tramites/listado/tramites/:idEntidad, GET
p, SOLICITANTE, /api/flujos/tramite/:idTramite, GET
p, ADMINISTRADOR UNIDAD, /api/flujos/:idFlujo/exportar, POST
p, ADMINISTRADOR UNIDAD, /api/flujos/importar, POST
p, OPERADOR, /api/tramites-certificaciones/:idTramiteCertificacion/observaciones, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/observaciones, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/observaciones, GET
p, ADMINISTRADOR UNIDAD, /api/tramites-certificaciones/:idTramiteCertificacion/observaciones, GET
p, OPERADOR, /api/tramites-certificaciones/solicitudes, GET
p, SOLICITANTE, /api/tramites-certificaciones/solicitudes, GET
p, SUPERVISOR, /api/tramites-certificaciones/solicitudes, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/info, GET
p, SUPERVISOR, /api/tramite-pasos/obtener-pasos-info/:idTramitePaso, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/liberar-ultimo-paso, PATCH
p, SOLICITANTE, /api/tramite-pasos/:idTramitePaso/obtener-info-pago, GET
p, OPERADOR, /api/tramite-pasos/:idTramitePaso/obtener-info-pago, GET
p, ADMINISTRADOR UNIDAD, /api/tramite-pasos/:idTramitePaso/obtener-info-pago, GET
p, SOLICITANTE, /api/tramite-pasos/:idTramitePaso/certificado-pdf, GET
p, ADMINISTRADOR UNIDAD, /api/tramite-pasos/:idTramitePaso/certificado-pdf, GET
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/derivar-siguiente-paso, PATCH
p, SUPERVISOR, /api/tramites-certificaciones/:idTramiteCertificacion/forzar-paso/:idTramitePaso, PATCH
p, ADMINISTRADOR ENTIDAD, /api/dashboard/entidad, GET
p, ADMINISTRADOR UNIDAD, /api/dashboard/entidad, GET
p, OPERADOR, /api/dashboard/operador, GET
p, SUPERVISOR, /api/dashboard/supervisor, GET
p, SOLICITANTE, /api/tramites-certificaciones/:idTramiteCertificacion/ejecutar, POST
```
