> <p><a href="../README.md">Documentación</a> / Arquitectura</p>

# Proyecto base Backend

## Estructura de directorios

```
.
├── .husky                      # directorio autogenerado (valida el código cada vez que se realiza un commit)
├── backups                     # directorio con instrucciones para realizar backups de la base de datos
│   ├── BACKUP_AND_RESTORE.md
│   ├── dbbackup_docker.sh
│   ├── dbbackup.sh
│   ├── dbrestore_docker.sh
│   ├── dbrestore.sh
│   └── dbrestore.sql
├── CHANGELOG.md
├── database
│   ├── migraciones
│   │   └── 1724945875480-actualizar-campos-objetos.ts
│   ├── migrations
│   │   └── 1750948629621-init.ts
│   ├── scripts                     # directorio con instrucciones para crear la Base de Datos desde cero
│   │   ├── dbcreate_docker.sh
│   │   ├── dbcreate.sql
│   │   └── README.md
│   └── seeds                       # directorio con los registros semilla (seeds)
│       ├── 1611497480901-modulo.ts
│       ├── 1611498173795-rol.ts
│       ├── 1617712857472-insert-casbin-rules.ts
│       ├── 1617820337609-inserts-parametros.ts
│       ├── 1718397167980-objeto.ts
│       └── 1718397167981-campo.ts
├── docs                            # directorio con la documentacion del proyecto
│   ├── anexos
│   │   ├── grafo.md
│   │   └── validacion-flujos.md
│   ├── arquitectura
│   │   ├── arquitectura.md
│   │   ├── DiagramaC4.md
│   │   └── imagenes
│   │       ├── logoAgetic.png
│   │       ├── modulo-autenticacion.png
│   │       ├── modulo-autorizacion.png
│   │       ├── modulo-external.png
│   │       ├── modulo-nucleo.png
│   │       └── modulo-usuario.png
│   ├── database
│   │   ├── DiagramaDB.md
│   │   ├── DiccionarioDatos.md
│   │   └── imagenes
│   │       ├── DiagramaER.png
│   │       ├── EsquemaEntidades.png
│   │       ├── EsquemaMotor.png
│   │       ├── EsquemaParametricas.png
│   │       ├── EsquemaProyecto.png
│   │       ├── EsquemaTramites.png
│   │       └── EsquemaUsuarios.png
│   ├── especificaciones
│   │   ├── Administración 1.6.pdf
│   │   ├── Atención 5.1.pdf
│   │   ├── Flujos 3.4.pdf
│   │   ├── Formularios 2.5.pdf
│   │   └── Portal Público 4.3.pdf
│   ├── openapi.yaml
│   ├── permisos.md
│   ├── README.md
│   └── secuencias
│       ├── diagramas
│       │   ├── DiagramaSecuenciaMotorSolicitante.png
│       │   ├── formulario-llave.md
│       │   ├── motor.md
│       │   └── vault-minio.md
│       └── secuencias.md
├── public                 # directorio que se expone de forma pública al levantar el servicio (contiene logos e iconos)
│   ├── apple-touch-icon-ipad-76x76.png
│   ├── apple-touch-icon-ipad-76x76-precomposed.png
│   ├── apple-touch-icon-ipad-retina-152x152.png
│   ├── apple-touch-icon-ipad-retina-152x152-precomposed.png
│   ├── apple-touch-icon-iphone-60x60.png
│   ├── apple-touch-icon-iphone-60x60-precomposed.png
│   ├── apple-touch-icon-iphone-retina-120x120.png
│   ├── apple-touch-icon-iphone-retina-120x120-precomposed.png
│   ├── favicon.ico
│   ├── imgs
│   │   └── logo-ptc-dark.svg
│   └── index.html
├── scripts                 # directorio que contiene scripts
│   ├── key_iv_aes.js
│   └── sample.sh
├── src
│   ├── app.controller.spec.ts
│   ├── app.controller.ts
│   ├── application                         # directorio con logica de negocio de la aplicación
│   │   ├── application.module.ts           # Fichero para cargar los módulos de la aplicación
│   │   ├── dashboard
│   │   │   ├── constants
│   │   │   │   └── index.ts
│   │   │   ├── controller
│   │   │   │   └── dashboard.controller.ts
│   │   │   ├── dashboard.module.ts
│   │   │   ├── dto
│   │   │   │   ├── dashboard.dto.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── notificacion.dto.ts
│   │   │   │   └── widgetDashboard.dto.ts
│   │   │   └── service
│   │   │       └── dashboard.service.ts
│   │   ├── entidad
│   │   │   ├── constants
│   │   │   │   └── index.ts
│   │   │   ├── controller
│   │   │   │   ├── archivo.controller.ts
│   │   │   │   ├── catalogo-entidad.controller.ts
│   │   │   │   ├── credencial.controller.ts
│   │   │   │   ├── entidad.controller.ts
│   │   │   │   ├── form-peticion.controller.ts
│   │   │   │   ├── formulario.controller.ts
│   │   │   │   └── peticion.controller.ts
│   │   │   ├── dtos
│   │   │   │   ├── acciones.dto.ts
│   │   │   │   ├── archivo.dto.ts
│   │   │   │   ├── campo.dto.ts
│   │   │   │   ├── catalogo-entidad.dto.ts
│   │   │   │   ├── cierre.dto.ts
│   │   │   │   ├── configuracion.dto.ts
│   │   │   │   ├── credencial.dto.ts
│   │   │   │   ├── entidad.dto.ts
│   │   │   │   ├── filtro.dto.ts
│   │   │   │   ├── formulario.dto.ts
│   │   │   │   ├── formulario-estructura.dto.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── objeto.dto.ts
│   │   │   │   ├── params-id.dto.ts
│   │   │   │   ├── params-uuid.dto.ts
│   │   │   │   └── peticion.dto.ts
│   │   │   ├── entidad.module.ts
│   │   │   ├── entity
│   │   │   │   ├── archivo.entity.ts
│   │   │   │   ├── campo.entity.ts
│   │   │   │   ├── catalogo-entidad.entity.ts
│   │   │   │   ├── cierre.entity.ts
│   │   │   │   ├── credencial.entity.ts
│   │   │   │   ├── entidad.entity.ts
│   │   │   │   ├── formulario.entity.ts
│   │   │   │   ├── objeto.entity.ts
│   │   │   │   └── peticion.entity.ts
│   │   │   ├── interface
│   │   │   │   ├── certificado-estructura.inteface.ts
│   │   │   │   ├── icono.interface.ts
│   │   │   │   └── respuesta-peticion.interface.ts
│   │   │   ├── repository
│   │   │   │   ├── archivo.repository.ts
│   │   │   │   ├── campo.respository.ts
│   │   │   │   ├── catalogo-entidad.repository.ts
│   │   │   │   ├── cierre.repository.ts
│   │   │   │   ├── credencial.repository.ts
│   │   │   │   ├── entidad.repository.ts
│   │   │   │   ├── formulario.repository.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── objeto.repository.ts
│   │   │   │   └── peticion.repository.ts
│   │   │   ├── service
│   │   │   │   ├── archivo.service.ts
│   │   │   │   ├── campo.service.ts
│   │   │   │   ├── catalogo-entidad.service.ts
│   │   │   │   ├── certificado-estructura.service.ts
│   │   │   │   ├── credencial.service.ts
│   │   │   │   ├── entidad-arbol.service.ts
│   │   │   │   ├── entidad.service.ts
│   │   │   │   ├── evaluador-expresion.service.ts
│   │   │   │   ├── form-peticion.service.spec.ts
│   │   │   │   ├── form-peticion.service.ts
│   │   │   │   ├── formulario.service.ts
│   │   │   │   ├── material-icon.service.ts
│   │   │   │   ├── objeto.service.ts
│   │   │   │   ├── peticion.service.ts
│   │   │   │   ├── url-validacion.service.ts
│   │   │   │   ├── validacion
│   │   │   │   │   ├── interface
│   │   │   │   │   │   └── visitor.interface.ts
│   │   │   │   │   ├── util
│   │   │   │   │   │   ├── componente-formulario.ts
│   │   │   │   │   │   ├── errores-formulario.ts
│   │   │   │   │   │   ├── integridad-datos-estructura.ts
│   │   │   │   │   │   └── integridad-datos.ts
│   │   │   │   │   └── visitor
│   │   │   │   │       └── formulario.visitor.ts
│   │   │   │   └── validar-formulario.service.ts
│   │   │   ├── template
│   │   │   │   ├── encabezado-formulario.ts
│   │   │   │   └── servicios-internos.ts
│   │   │   └── util
│   │   │       ├── arbol-entidad.ts
│   │   │       └── peticion.ts
│   │   ├── flujo
│   │   │   ├── constant
│   │   │   │   └── index.ts
│   │   │   ├── controller
│   │   │   │   ├── conexion.controller.ts
│   │   │   │   ├── flujo.controller.ts
│   │   │   │   └── nodo.controller.ts
│   │   │   ├── dto
│   │   │   │   ├── asignacion-permiso.dto.ts
│   │   │   │   ├── conexion.dto.ts
│   │   │   │   ├── flujo.dto.ts
│   │   │   │   ├── nodo-certificado.dto.ts
│   │   │   │   ├── nodo-condicion.dto.ts
│   │   │   │   ├── nodo.dto.ts
│   │   │   │   ├── nodo-fin.dto.ts
│   │   │   │   ├── nodo-formulario.dto.ts
│   │   │   │   ├── nodo-inicio.dto.ts
│   │   │   │   ├── nodo-iop.dto.ts
│   │   │   │   ├── nodo-mensajeria.dto.ts
│   │   │   │   ├── nodo-ppe.dto.ts
│   │   │   │   ├── nodo-tarea.dto.ts
│   │   │   │   ├── nodoYPasoActual.dto.ts
│   │   │   │   ├── tramite-paso.dto.ts
│   │   │   │   ├── tranferencia.dto.ts
│   │   │   │   └── usuario-asignado.dto.ts
│   │   │   ├── entity
│   │   │   │   ├── asignacion-permiso.entity.ts
│   │   │   │   ├── conexion.entity.ts
│   │   │   │   ├── flujo.entity.ts
│   │   │   │   ├── nodo.entity.ts
│   │   │   │   └── usuario-asignado.entity.ts
│   │   │   ├── flujo.module.ts
│   │   │   ├── interface
│   │   │   │   ├── evento-permiso.interface.ts
│   │   │   │   └── nodo.interface.ts
│   │   │   ├── mapper
│   │   │   │   └── credencial.mapper.ts
│   │   │   ├── pipe
│   │   │   │   └── dto-nodo.pipe.ts
│   │   │   ├── repository
│   │   │   │   ├── asignacion-permiso.repository.ts
│   │   │   │   ├── conexion.repository.ts
│   │   │   │   ├── flujo.repository.ts
│   │   │   │   ├── nodo.repository.ts
│   │   │   │   └── usuario-asignado.repository.ts
│   │   │   ├── service
│   │   │   │   ├── asignacion-permiso.service.ts
│   │   │   │   ├── conexion.service.ts
│   │   │   │   ├── flujo.service.ts
│   │   │   │   ├── grafo.service.ts
│   │   │   │   ├── grafo.ts
│   │   │   │   ├── interfaces
│   │   │   │   │   └── nodo-transferencia.interface.ts
│   │   │   │   ├── nodo.service.ts
│   │   │   │   ├── transferencia
│   │   │   │   │   ├── nodos
│   │   │   │   │   │   ├── certificado-transferencia.ts
│   │   │   │   │   │   ├── decision-transferencia.ts
│   │   │   │   │   │   ├── formulario-transferencia.ts
│   │   │   │   │   │   ├── iop-transferencia.ts
│   │   │   │   │   │   └── ppe-transferencia.ts
│   │   │   │   │   ├── nodo-transferencia.factory.ts
│   │   │   │   │   ├── transferencia.service.ts
│   │   │   │   │   └── utils
│   │   │   │   │       ├── archivo-ptc.ts
│   │   │   │   │       ├── encriptacion.ts
│   │   │   │   │       └── objeto-formulario.ts
│   │   │   │   └── usuario-asignado.service.ts
│   │   │   ├── strategy
│   │   │   │   ├── nodo-certificado.strategy.ts
│   │   │   │   ├── nodo-condicion.strategy.ts
│   │   │   │   ├── nodo-fin-strategy.ts
│   │   │   │   ├── nodo-formulario.strategy.ts
│   │   │   │   ├── nodo-inicio-strategy.ts
│   │   │   │   ├── nodo-iop.strategy.ts
│   │   │   │   ├── nodo-mensajeria.strategy.ts
│   │   │   │   ├── nodo-ppe.strategy.ts
│   │   │   │   └── nodo-tarea.strategy.ts
│   │   │   ├── util
│   │   │   │   ├── flujo.ts
│   │   │   │   ├── nodo-tarea.helper.ts
│   │   │   │   ├── validation.util.ts
│   │   │   │   └── versionamiento.ts
│   │   │   └── validation
│   │   │       ├── constant
│   │   │       │   └── index.ts
│   │   │       ├── interface
│   │   │       │   └── visitor.interface.ts
│   │   │       ├── util
│   │   │       │   ├── errores-flujo.ts
│   │   │       │   └── nodo-grafo.ts
│   │   │       ├── validacion-flujo.service.ts
│   │   │       ├── validator
│   │   │       │   ├── certificado.validator.ts
│   │   │       │   ├── comun.validator.ts
│   │   │       │   ├── desicion.validator.ts
│   │   │       │   ├── formulario.validator.ts
│   │   │       │   ├── iop.validator.ts
│   │   │       │   ├── mensajeria.validator.ts
│   │   │       │   ├── pago.validator.ts
│   │   │       │   └── tarea.validator.ts
│   │   │       └── visitor
│   │   │           ├── bucles.visitor.ts
│   │   │           ├── configuracion.visitor.ts
│   │   │           ├── main.visitor.ts
│   │   │           ├── mapeo.visitor.ts
│   │   │           └── salida.visitor.ts
│   │   ├── parametro
│   │   │   ├── constant                                # directorio con constantes
│   │   │   │   └── index.ts
│   │   │   ├── controller                              # directorio con controladores
│   │   │   │   ├── index.ts
│   │   │   │   ├── parametro.controller.spec.ts
│   │   │   │   ├── parametro.controller.ts
│   │   │   │   └── parametro-unidad.controller.ts
│   │   │   ├── dto                                     # directorio con DTO's
│   │   │   │   ├── actualizar-parametro.dto.ts
│   │   │   │   ├── crear-parametro.dto.ts
│   │   │   │   ├── crear-parametro-unidad.dto.ts
│   │   │   │   ├── grupo.dto.ts
│   │   │   │   └── index.ts
│   │   │   ├── entity
│   │   │   │   ├── index.ts
│   │   │   │   ├── parametro.entity.ts
│   │   │   │   └── parametro-unidad.entity.ts
│   │   │   ├── iconify-icons-list.json
│   │   │   ├── material-icons-list-json.json
│   │   │   ├── parametro.module.ts
│   │   │   ├── repository
│   │   │   │   ├── index.ts
│   │   │   │   ├── parametro.repository.ts
│   │   │   │   └── parametro-unidad.repository.ts
│   │   │   └── service
│   │   │       ├── index.ts
│   │   │       ├── parametro.service.spec.ts
│   │   │       ├── parametro.service.ts
│   │   │       └── parametro-unidad.service.ts
│   │   └── tramite
│   │       ├── constants
│   │       │   └── index.ts
│   │       ├── controller
│   │       │   ├── catalogo-categoria.controller.ts
│   │       │   ├── catalogo-tramite.controller.ts
│   │       │   ├── tramite-certificacion.controller.ts
│   │       │   ├── tramite.controller.ts
│   │       │   ├── tramite-notificacion.controller.ts
│   │       │   ├── tramite-paso.controller.ts
│   │       │   └── tramite-publico.controller.ts
│   │       ├── dto
│   │       │   ├── bitacora-tramite.dto.ts
│   │       │   ├── catalogo-categoria.dto.ts
│   │       │   ├── catalogo-tramite-categoria.dto.ts
│   │       │   ├── catalogo-tramite.dto.ts
│   │       │   ├── decision.dto.ts
│   │       │   ├── formularioDetalle.dto.ts
│   │       │   ├── forzarPaso.dto.ts
│   │       │   ├── params-id.dto.ts
│   │       │   ├── tarea.dto.ts
│   │       │   ├── tramite-aprobacion.dto.ts
│   │       │   ├── tramite-archivo.dto.ts
│   │       │   ├── tramite-certificacion.dto.ts
│   │       │   ├── tramite.dto.ts
│   │       │   ├── tramite-notificacion.dto.ts
│   │       │   ├── tramite-pago.dto.ts
│   │       │   ├── tramite-paso.dto.ts
│   │       │   ├── tramite-paso-operador.dto.ts
│   │       │   ├── tramite-producto.dto.ts
│   │       │   └── tramite-publico.dto.ts
│   │       ├── entity
│   │       │   ├── bitacora-tramite.entity.ts
│   │       │   ├── catalogo-categoria.entity.ts
│   │       │   ├── catalogo-tramite.entity.ts
│   │       │   ├── catalogo-tramites-categorias.entity.ts
│   │       │   ├── decision.entity.ts
│   │       │   ├── tramite-aprobacion.entity.ts
│   │       │   ├── tramite-archivo.entity.ts
│   │       │   ├── tramite-certificacion.entity.ts
│   │       │   ├── tramite.entity.ts
│   │       │   ├── tramite-notificacion.entity.ts
│   │       │   ├── tramite-observacion.entity.ts
│   │       │   ├── tramite-pago.entity.ts
│   │       │   ├── tramite-paso.entity.ts
│   │       │   ├── tramite-paso-operador.entity.ts
│   │       │   └── tramite-producto.entity.ts
│   │       ├── interfaces
│   │       │   └── TramiteCategoriaSincro.ts
│   │       ├── notificacion
│   │       │   ├── guards
│   │       │   │   ├── jwt-notificacion.guard.ts
│   │       │   │   └── jwt-notificacion.strategy.ts
│   │       │   └── notificacion.service.ts
│   │       ├── repository
│   │       │   ├── bitacora-tramite.repository.ts
│   │       │   ├── catalogo-categoria.repository.ts
│   │       │   ├── catalogo-tramite-categoria.repositorio.ts
│   │       │   ├── catalogo-tramite.repository.ts
│   │       │   ├── decison.repository.ts
│   │       │   ├── tramite-aprobacion.repository.ts
│   │       │   ├── tramite-archivo.repository.ts
│   │       │   ├── tramite-certificacion.repository.ts
│   │       │   ├── tramite-notificacion.repository.ts
│   │       │   ├── tramite-observacion.repository.ts
│   │       │   ├── tramite-pago.repository.ts
│   │       │   ├── tramite-paso-operador.repository.ts
│   │       │   ├── tramite-paso.repository.ts
│   │       │   ├── tramite-producto.repository.ts
│   │       │   └── tramite.repository.ts
│   │       ├── service
│   │       │   ├── bitacora-tramite.service.spec.ts
│   │       │   ├── bitacora-tramite.service.ts
│   │       │   ├── catalogo-categoria.service.spec.ts
│   │       │   ├── catalogo-categoria.service.ts
│   │       │   ├── catalogo-tramite.service.spec.ts
│   │       │   ├── catalogo-tramite.service.ts
│   │       │   ├── decision.service.spec.ts
│   │       │   ├── decision.service.ts
│   │       │   ├── interfaces
│   │       │   │   └── data-mapper.interface.ts
│   │       │   ├── mapper
│   │       │   │   ├── data-mapper.factory.ts
│   │       │   │   ├── mapper.service.spec.ts
│   │       │   │   ├── mapper.service.ts
│   │       │   │   ├── strategies
│   │       │   │   │   ├── certificado-mapper.ts
│   │       │   │   │   ├── decision-mapper.ts
│   │       │   │   │   ├── formulario-mapper.ts
│   │       │   │   │   ├── iop-mapper.ts
│   │       │   │   │   ├── mensajeria-mapper.ts
│   │       │   │   │   ├── ppe-mapper.ts
│   │       │   │   │   └── tarea-mapper.ts
│   │       │   │   └── types
│   │       │   │       └── entradaNodos.ts
│   │       │   ├── motor
│   │       │   │   ├── interface
│   │       │   │   │   └── motor.interface.ts
│   │       │   │   ├── strategy
│   │       │   │   │   ├── certificado-motor.strategy.ts
│   │       │   │   │   ├── decision-motor.strategy.ts
│   │       │   │   │   ├── fin-motor.strategy.ts
│   │       │   │   │   ├── formulario-motor.strategy.ts
│   │       │   │   │   ├── inicio-motor.strategy.ts
│   │       │   │   │   ├── iop-motor.strategy.ts
│   │       │   │   │   ├── mensajeria-motor.strategy.ts
│   │       │   │   │   ├── motor.factory.ts
│   │       │   │   │   ├── pago-motor.strategy.ts
│   │       │   │   │   └── tarea-motor.strategy.ts
│   │       │   │   └── tramite-motor.service.ts
│   │       │   ├── tramite-aprobacion.service.spec.ts
│   │       │   ├── tramite-aprobacion.service.ts
│   │       │   ├── tramite-archivo.service.ts
│   │       │   ├── tramite-certificacion.service.ts
│   │       │   ├── tramite-notificacion.service.spec.ts
│   │       │   ├── tramite-notificacion.service.ts
│   │       │   ├── tramite-obsercacion.service.spec.ts
│   │       │   ├── tramite-obsercacion.service.ts
│   │       │   ├── tramite-pago.service.spec.ts
│   │       │   ├── tramite-pago.service.ts
│   │       │   ├── tramite-paso-operador.service.ts
│   │       │   ├── tramite-paso.service.ts
│   │       │   ├── tramite-producto.service.ts
│   │       │   ├── tramite-publico.service.ts
│   │       │   ├── tramite.service.ts
│   │       │   ├── tramite-supervisor.service.ts
│   │       │   └── transiciones
│   │       │       ├── formulario
│   │       │       │   ├── tramite-formulario.service.ts
│   │       │       │   └── transicion-formulario.service.ts
│   │       │       ├── pago
│   │       │       │   ├── tramite-ppe.service.ts
│   │       │       │   └── transicion-pago.service.ts
│   │       │       └── transicion.service.ts
│   │       ├── tramite.module.ts
│   │       └── util
│   │           ├── Acceso.ts
│   │           ├── EstructuraYJSON.ts
│   │           └── operaciones-formulario.ts
│   ├── app.module.ts                           # Modulo principal de composicion de otros modulos
│   ├── common                                  # directorio con modulos comunes (utilitarios, contantes, etc)
│   │   ├── base
│   │   │   ├── base-controller.ts
│   │   │   ├── base-exception-filter.ts
│   │   │   ├── base-service.ts
│   │   │   └── index.ts
│   │   ├── constants
│   │   │   ├── index.ts
│   │   │   └── response-messages.ts
│   │   ├── decorators
│   │   │   ├── sesion.decorator.ts
│   │   │   └── transaccion.decorator.ts
│   │   ├── dto
│   │   │   ├── abstract-controller.dto.ts
│   │   │   ├── error-response.dto.ts
│   │   │   ├── paginacion-query.dto.ts
│   │   │   ├── params-id.dto.ts
│   │   │   ├── params-uuid.dto.ts
│   │   │   ├── sesion.dto.ts
│   │   │   ├── success-response.dto.ts
│   │   │   └── total-rows-response.dto.ts
│   │   ├── entity
│   │   │   └── auditoria.entity.ts
│   │   ├── exceptions
│   │   │   ├── external-service.exception.ts
│   │   │   └── index.ts
│   │   ├── filters
│   │   │   └── http-exception.filter.ts
│   │   ├── interceptors
│   │   │   ├── index.ts
│   │   │   └── TimeoutInterceptor.ts
│   │   ├── lib
│   │   │   ├── cookie.service.ts
│   │   │   ├── encrypt.service.ts
│   │   │   ├── generador-pdf.service.ts
│   │   │   ├── json-sanitizer.service.ts
│   │   │   ├── json.service.ts
│   │   │   ├── pdf.service.spec.ts
│   │   │   ├── pdf.service.ts
│   │   │   ├── text.service.spec.ts
│   │   │   ├── text.service.ts
│   │   │   ├── type-validator.service.ts
│   │   │   └── util.service.ts
│   │   ├── middlewares
│   │   │   ├── authorization.middleware.ts
│   │   │   ├── index.ts
│   │   │   └── LoggerMiddleware.ts
│   │   ├── params
│   │   │   └── index.ts
│   │   ├── templates
│   │   │   └── templates-email.service.ts
│   │   ├── transacciones
│   │   │   ├── transaccion-manager.ts
│   │   │   └── transaccion.module.ts
│   │   ├── transitions
│   │   │   ├── constants
│   │   │   │   └── constants.ts
│   │   │   ├── interfaces
│   │   │   │   └── transicionable.interface.ts
│   │   │   ├── machines
│   │   │   │   ├── maquina-credencial.ts
│   │   │   │   ├── maquina-entidad.ts
│   │   │   │   ├── maquina-flujo.ts
│   │   │   │   ├── maquina-formulario.ts
│   │   │   │   ├── maquina-grupo.ts
│   │   │   │   ├── maquina-peticion.ts
│   │   │   │   └── maquina-tramite.ts
│   │   │   └── validar-transicion-estado.service.ts
│   │   ├── utils
│   │   │   ├── app-mine-type.ts
│   │   │   ├── date.ts
│   │   │   ├── file-upload.utils.ts
│   │   │   ├── interprete-estados.ts
│   │   │   ├── magic-numbers.ts
│   │   │   ├── mapper.ts
│   │   │   └── template.ts
│   │   └── validation
│   │       ├── correo-lista.validator.spec.ts
│   │       ├── correo-lista.validator.ts
│   │       ├── credencial.validator.ts
│   │       ├── formulario
│   │       │   ├── patrones.ts
│   │       │   ├── RulesValidator.ts
│   │       │   └── validador-fechas.ts
│   │       ├── formulario-estructura.validator.ts
│   │       ├── i18n
│   │       │   └── es.enum.ts
│   │       ├── index.ts
│   │       ├── json-object.validator.ts
│   │       ├── magic-number.validator.ts
│   │       ├── nombre-apellido.validator.spec.ts
│   │       ├── nombre-apellido.validator.ts
│   │       ├── nro-documento.validator.spec.ts
│   │       ├── nro-documento.validator.ts
│   │       ├── numero-magico.validator.ts
│   │       └── url-valida.validator.ts
│   ├── core                                                    # directorio con modulos del nucleo del proyecto base
│   │   ├── authentication                                      # Modulo de autenticacion
│   │   │   ├── authentication.module.ts
│   │   │   ├── controller
│   │   │   │   ├── authentication.controller.spec.ts
│   │   │   │   ├── authentication.controller.ts
│   │   │   │   └── refreshTokens.controller.ts
│   │   │   ├── decorator
│   │   │   │   └── oidc-access-token.decorator.ts
│   │   │   ├── dto
│   │   │   │   └── index.dto.ts
│   │   │   ├── entity
│   │   │   │   ├── refreshTokens.entity.ts
│   │   │   │   └── session.entity.ts
│   │   │   ├── guards
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   ├── local-auth.guard.ts
│   │   │   │   └── oidc-auth.guard.ts
│   │   │   ├── oidc.client.ts
│   │   │   ├── repository
│   │   │   │   └── refreshTokens.repository.ts
│   │   │   ├── service
│   │   │   │   ├── authentication.service.spec.ts
│   │   │   │   ├── authentication.service.ts
│   │   │   │   └── refreshTokens.service.ts
│   │   │   ├── session.serializer.ts
│   │   │   └── strategies
│   │   │       ├── jwt.strategy.ts
│   │   │       ├── local.strategy.ts
│   │   │       └── oidc.strategy.ts
│   │   ├── authorization                                            # Modulo de autorizacion
│   │   │   ├── authorization.module.ts
│   │   │   ├── constant
│   │   │   │   └── index.ts
│   │   │   ├── controller
│   │   │   │   ├── authorization.controller.spec.ts
│   │   │   │   ├── authorization.controller.ts
│   │   │   │   ├── authorization.service.ts
│   │   │   │   └── rol.controller.ts
│   │   │   ├── dto
│   │   │   │   ├── actualizar-modulo.dto.ts
│   │   │   │   ├── actualizar-rol.dto.ts
│   │   │   │   ├── crear-modulo.dto.ts
│   │   │   │   ├── crear-rol.dto.ts
│   │   │   │   ├── filtros-politicas.dto.ts
│   │   │   │   ├── params-id.dto.ts
│   │   │   │   └── politica.dto.ts
│   │   │   ├── entity
│   │   │   │   ├── casbin.entity.ts
│   │   │   │   ├── modulo.entity.ts
│   │   │   │   ├── rol.entity.ts
│   │   │   │   └── usuario-rol.entity.ts
│   │   │   ├── guards
│   │   │   │   ├── casbin.guard.ts
│   │   │   │   └── rol.guard.ts
│   │   │   ├── repository
│   │   │   │   ├── modulo.repository.ts
│   │   │   │   ├── rol.repository.ts
│   │   │   │   └── usuario-rol.repository.ts
│   │   │   ├── rol.decorator.ts
│   │   │   ├── rol.enum.ts
│   │   │   └── service
│   │   │       ├── modulo.service.ts
│   │   │       ├── rol.service.spec.ts
│   │   │       ├── rol.service.ts
│   │   │       └── usuario-rol.service.ts
│   │   ├── config                                          # Modulo de configuraciones base
│   │   │   ├── authorization
│   │   │   │   ├── authorization.module.ts
│   │   │   │   ├── model.conf
│   │   │   │   └── policy.csv
│   │   │   ├── config.module.ts
│   │   │   └── database
│   │   │       └── database.module.ts
│   │   ├── core.module.ts                                  # Fichero para cargar los módulos core
│   │   ├── cron
│   │   │   ├── constants.ts
│   │   │   ├── cron.module.ts
│   │   │   └── cron.service.ts
│   │   ├── events
│   │   │   ├── events.module.ts
│   │   │   ├── gateway.events.ts
│   │   │   └── service
│   │   │       └── socket.service.ts
│   │   ├── external-services                               # Modulo de servicios externos
│   │   │   ├── aprobacionCD
│   │   │   │   ├── aprobacionCD.controller.ts
│   │   │   │   ├── aprobacionCD.module.ts
│   │   │   │   ├── aprobacionCD.service.ts
│   │   │   │   ├── dto
│   │   │   │   │   └── aprobacion.dto.ts
│   │   │   │   └── types
│   │   │   │       └── index.ts
│   │   │   ├── broker
│   │   │   │   ├── broker.module.ts
│   │   │   │   ├── broker.service.ts
│   │   │   │   ├── config
│   │   │   │   │   └── constants.ts
│   │   │   │   ├── dto
│   │   │   │   │   ├── message-rpc.ts
│   │   │   │   │   └── router.dto.ts
│   │   │   │   └── interfaces
│   │   │   │       └── broker.ts
│   │   │   ├── external.module.ts
│   │   │   ├── firmador
│   │   │   │   ├── dto
│   │   │   │   │   ├── firmador.ts
│   │   │   │   │   └── validador.dto.ts
│   │   │   │   ├── firmador.module.ts
│   │   │   │   ├── firmador.service.spec.ts
│   │   │   │   ├── firmador.service.ts
│   │   │   │   └── interfaces
│   │   │   │       └── firmador.service.interface.ts
│   │   │   ├── gobbo
│   │   │   │   ├── gobbo.dto.ts
│   │   │   │   ├── gobbo.module.ts
│   │   │   │   └── gobbo.service.ts
│   │   │   ├── iop
│   │   │   │   ├── constants
│   │   │   │   │   └── index.ts
│   │   │   │   ├── iop.dto.ts
│   │   │   │   ├── iop.entity.ts
│   │   │   │   ├── iop.module.ts
│   │   │   │   ├── iop.repository.ts
│   │   │   │   ├── iop.service.ts
│   │   │   │   ├── segip
│   │   │   │   │   ├── segip.module.ts
│   │   │   │   │   ├── segip.service.spec.ts
│   │   │   │   │   └── segip.service.ts
│   │   │   │   └── sin
│   │   │   │       ├── credenciales.dto.ts
│   │   │   │       ├── sin.module.ts
│   │   │   │       ├── sin.service.spec.ts
│   │   │   │       ├── sin.service.ts
│   │   │   │       └── types
│   │   │   │           └── index.d.ts
│   │   │   ├── mensajeria
│   │   │   │   ├── dto
│   │   │   │   │   └── mensajeria-send.dto.ts
│   │   │   │   ├── mensajeria.module.ts
│   │   │   │   ├── mensajeria-respuesta-type.ts
│   │   │   │   ├── mensajeria.service.spec.ts
│   │   │   │   └── mensajeria.service.ts
│   │   │   ├── minio-client
│   │   │   │   ├── files
│   │   │   │   │   └── app-mine-type.ts
│   │   │   │   ├── interfaces
│   │   │   │   │   └── file.model.ts
│   │   │   │   ├── minio-client.module.ts
│   │   │   │   └── servicio
│   │   │   │       ├── bucket.service.ts
│   │   │   │       ├── minio-file.service.ts
│   │   │   │       ├── minio.service.spec.ts
│   │   │   │       └── minio.service.ts
│   │   │   ├── ppe
│   │   │   │   ├── constant
│   │   │   │   │   └── index.ts
│   │   │   │   ├── dto
│   │   │   │   │   ├── consulta.dto.ts
│   │   │   │   │   ├── notificacion.dto.ts
│   │   │   │   │   ├── parametros.dto.ts
│   │   │   │   │   ├── realizar-pago.dto.ts
│   │   │   │   │   └── respuesta-pago.dto.ts
│   │   │   │   ├── ppe.controller.ts
│   │   │   │   ├── ppe.module.ts
│   │   │   │   ├── ppe.service.ts
│   │   │   │   └── __test__
│   │   │   │       └── ppe.controller.spec.ts
│   │   │   ├── push
│   │   │   │   ├── push.dto.ts
│   │   │   │   ├── push.module.ts
│   │   │   │   └── push.service.ts
│   │   │   ├── qr-documentos-digitales
│   │   │   │   ├── qr.dto.ts
│   │   │   │   ├── qr.interface.ts
│   │   │   │   ├── qr.module.ts
│   │   │   │   ├── qr.service.ts
│   │   │   │   └── utils
│   │   │   │       └── oidc-access-token.ts
│   │   │   ├── redis
│   │   │   │   ├── redis.module.ts
│   │   │   │   ├── redis.provider.ts
│   │   │   │   └── redis.service.ts
│   │   │   ├── reporteador
│   │   │   │   ├── constants
│   │   │   │   │   └── index.ts
│   │   │   │   ├── dto
│   │   │   │   │   └── reporteador.dto.ts
│   │   │   │   ├── interfaces
│   │   │   │   │   └── ReporteadorService.interface.ts
│   │   │   │   ├── reporteador.module.ts
│   │   │   │   ├── reporteador.service.spec.ts
│   │   │   │   └── reporteador.service.ts
│   │   │   └── vault
│   │   │       ├── constant
│   │   │       │   └── index.ts
│   │   │       ├── dto
│   │   │       │   ├── certificado-ssh.dto.ts
│   │   │       │   ├── cifrado.dto.ts
│   │   │       │   ├── motor-secretos.dto.ts
│   │   │       │   ├── otp-ssh.dto.ts
│   │   │       │   ├── politica.dto.ts
│   │   │       │   ├── secreto.dto.ts
│   │   │       │   └── token.dto.ts
│   │   │       ├── vault.enum.ts
│   │   │       ├── vault.module.ts
│   │   │       └── vault.service.ts
│   │   ├── logger
│   │   │   ├── classes
│   │   │   │   ├── BaseAudit.ts
│   │   │   │   ├── BaseException.ts
│   │   │   │   ├── BaseLog.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── LoggerConfig.ts
│   │   │   │   ├── LoggerModule.ts
│   │   │   │   └── LoggerService.ts
│   │   │   ├── constants
│   │   │   │   ├── errorcode.ts
│   │   │   │   ├── index.ts
│   │   │   │   └── initial-values.ts
│   │   │   ├── index.ts
│   │   │   ├── messages
│   │   │   │   └── index.ts
│   │   │   ├── README.md
│   │   │   ├── __tests__
│   │   │   │   ├── unit
│   │   │   │   │   ├── casos_uso
│   │   │   │   │   │   ├── ocultarInfo.ts
│   │   │   │   │   │   ├── printError.ts
│   │   │   │   │   │   ├── printInfo.ts
│   │   │   │   │   │   └── printWarn.ts
│   │   │   │   │   └── index.spec.ts
│   │   │   │   └── utils
│   │   │   │       ├── cmd.ts
│   │   │   │       ├── delay.ts
│   │   │   │       ├── index.ts
│   │   │   │       └── log-entry.ts
│   │   │   ├── tools
│   │   │   │   ├── index.ts
│   │   │   │   ├── print-info.ts
│   │   │   │   ├── print-logger-params.ts
│   │   │   │   ├── print-logo.ts
│   │   │   │   ├── print-nestjs-logo.ts
│   │   │   │   ├── print-nestjs-routes.ts
│   │   │   │   ├── print-routes.ts
│   │   │   │   └── stdout-write.ts
│   │   │   ├── types
│   │   │   │   └── index.ts
│   │   │   ├── UPGRADE.md
│   │   │   ├── utilities
│   │   │   │   ├── clean-param-value.ts
│   │   │   │   ├── get-context.ts
│   │   │   │   ├── get-error-stack.ts
│   │   │   │   ├── get-hostname.ts
│   │   │   │   ├── get-ip-address.ts
│   │   │   │   ├── get-origen.ts
│   │   │   │   ├── get-req-id.ts
│   │   │   │   ├── index.ts
│   │   │   │   ├── SQLLogger.ts
│   │   │   │   └── time-to-print.ts
│   │   │   └── utils
│   │   │       └── index.ts
│   │   ├── security
│   │   │   ├── command
│   │   │   │   └── credential.command.ts
│   │   │   ├── guards
│   │   │   │   └── jwt-client.guard.ts
│   │   │   └── security.module.ts
│   │   └── usuario
│   │       ├── constant
│   │       │   └── index.ts
│   │       ├── controller
│   │       │   ├── grupo.controller.ts
│   │       │   ├── usuario.controller.spec.ts
│   │       │   └── usuario.controller.ts
│   │       ├── dto
│   │       │   ├── actualizar-contrasena.dto.ts
│   │       │   ├── actualizar-usuario.dto.ts
│   │       │   ├── actualizar-usuario-rol.dto.ts
│   │       │   ├── crear-usuario-ciudadania.dto.ts
│   │       │   ├── crear-usuario-cuenta.dto.ts
│   │       │   ├── crear-usuario.dto.ts
│   │       │   ├── crear-usuario-plataforma.dto.ts
│   │       │   ├── filtros-usuario.dto.ts
│   │       │   ├── grupo.dto.ts
│   │       │   ├── grupo-usuario.dto.ts
│   │       │   ├── persona.dto.ts
│   │       │   ├── recuperar-cuenta.dto.ts
│   │       │   └── usuario.dto.ts
│   │       ├── entity
│   │       │   ├── grupo.entity.ts
│   │       │   ├── grupo-usuario.entity.ts
│   │       │   ├── persona.entity.ts
│   │       │   └── usuario.entity.ts
│   │       ├── repository
│   │       │   ├── grupo.repository.ts
│   │       │   ├── grupo-usuario.repository.ts
│   │       │   ├── persona.repository.ts
│   │       │   └── usuario.repository.ts
│   │       ├── service
│   │       │   ├── grupo.service.ts
│   │       │   ├── grupo-usuario.service.ts
│   │       │   ├── persona.service.ts
│   │       │   ├── usuario.service.spec.ts
│   │       │   └── usuario.service.ts
│   │       └── usuario.module.ts
│   ├── main-cli.ts
│   ├── main.ts                             # Archivo principal de aplicacion
│   ├── templates
│   │   ├── default.html
│   │   ├── estilos
│   │   │   └── base-styles.ts
│   │   ├── imageBase64.ts
│   │   ├── img
│   │   │   └── qrBase64.ts
│   │   └── vista-previa-qr.png
│   └── types
│       └── index.d.ts
├── test                    # Directorio con test de integracion
│   ├── app.e2e-spec.ts
│   └── jest-e2e.json
├── dockerfile
├── dockerfile.merge
├── dockerfile.setup
├── dockerfile.token
├── ecosystem.config.js.sample      # Archivo config para desplegar el servicio en entornos de producción
├── INSTALL.md                      # Archivo con instrucciones de instalación
├── LICENSE
├── nest-cli.json
├── ormconfig-default.ts
├── ormconfig-ptc.ts
├── ormconfig-seeds.ts
├── package.json                # Archivo para ejecutar scripts y declarar las dependencias del proyecto
├── package-lock.json
├── README.md                   # Archivo con informacion del proyecto
├── .env.sample                 # Archivo con variables de entorno
├── .commitlintrc.json          # Archivo config para validar el formato del mensaje en los commits
├── .eslintrc.js                # Archivo config para detectar y corregir errores en tiempo de desarrollo
├── .gitignore
├── .prettierrc                 # Archivo config para que el código se vea consistente y bien formateado
├── .gitlab-ci.yml
├── tsconfig.build.json
├── tsconfig.json
└── UPDATE.md                   # Archivo para instrucciones de actualización


```

## Estructura Modular

El proyecto contiene una estructura modular, a continuación se puede ver la composición de los más importantes:

### Módulo Nucleo

![Modulo Nucleo](./imagenes/modulo-nucleo.png 'Diagrama')

### Módulo Autenticación

![Modulo Autenticacion](./imagenes/modulo-autenticacion.png 'Diagrama')

### Módulo Autorización

![Modulo Autorizacion](./imagenes/modulo-autorizacion.png 'Diagrama')

### Módulo Usuario

![Modulo Usuario](./imagenes/modulo-usuario.png 'Diagrama')

### Módulo Servicios Externos

![Modulo Servicios Externos](./imagenes/modulo-external.png 'Diagrama')
