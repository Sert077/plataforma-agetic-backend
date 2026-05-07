import { CasbinRule } from '@/core/authorization/entity/casbin.entity'
import { RolEnum } from '@/core/authorization/rol.enum'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinRules1617712857472 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const frontendRoutes: CasbinValue = {
      '/admin/usuarios-administradores': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create|delete',
      },
      '/admin/usuarios': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'read|update|create|delete',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'read|update|create|delete',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|update|create|delete',
      },
      '/admin/perfil': {
        [RolEnum.ADMINISTRADOR]: 'read|update',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'read|update',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'read|update',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|update',
        [RolEnum.SUPERVISOR]: 'read|update',
        [RolEnum.OPERADOR]: 'read|update',
        [RolEnum.SOLICITANTE]: 'read|update',
      },
      '/admin/home': {
        [RolEnum.ADMINISTRADOR]: 'read',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'read',
      },
      '/admin/formularios': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update',
      },
      '/admin/flujos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update',
      },
      '/admin/entidades': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'read|create|update',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'read|create|update',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update',
      },
      '/admin/tramites': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update',
      },
      '/admin/peticiones': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update',
      },
      '/admin/credenciales': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update',
      },
      '/admin/pendientes': {
        [RolEnum.OPERADOR]: 'read|create|update',
        [RolEnum.SOLICITANTE]: 'read|create|update',
      },
      '/admin/concluidos': {
        [RolEnum.OPERADOR]: 'read|create|update',
        [RolEnum.SOLICITANTE]: 'read|create|update',
      },
      '/admin/solicitudes': {
        [RolEnum.OPERADOR]: 'read|create|update',
      },
      '/admin/rechazados': {
        [RolEnum.OPERADOR]: 'read|create|update',
        [RolEnum.SOLICITANTE]: 'read|create|update',
      },
      '/admin/fallidos': {
        [RolEnum.SUPERVISOR]: 'read|create|update',
      },
      '/admin/seguimiento': {
        [RolEnum.SUPERVISOR]: 'read|update|create',
      },
      '/admin/grupos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update',
      },
      '/admin/certificados': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read|create|update|delete',
      },
      '/admin/dashboard': {
        [RolEnum.SOLICITANTE]: 'read',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'read',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
        [RolEnum.SUPERVISOR]: 'read',
        [RolEnum.OPERADOR]: 'read',
      },
      '/tramites': {
        [RolEnum.TODOS]: 'read',
      },
      '/certificado': {
        [RolEnum.TODOS]: 'read',
      },
      '/tramites/:idTramite': {
        [RolEnum.TODOS]: 'read',
      },
      '/verificacion': {
        [RolEnum.TODOS]: 'read',
      },
      '/admin/manual': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
      },
      '/admin/manual/credenciales': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
      },
      '/admin/manual/servicios': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
      },
      '/admin/manual/flujos/nodo-iop': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
      },
      '/admin/manual/flujos/nodo-pago': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
      },
      '/admin/manual/flujos/nodo-tarea': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
      },
      '/admin/para-firma': {
        [RolEnum.OPERADOR]: 'read|create|update',
      },
      '/admin/reportes': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'read',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'read',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'read',
        [RolEnum.SUPERVISOR]: 'read',
      },
    }

    const backendRoutes: CasbinValue = {
      '/api/autorizacion/roles': {
        [RolEnum.ADMINISTRADOR]: 'GET',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      // usuario administrador de plataforma
      '/api/usuarios/administrador-plataforma': {
        [RolEnum.ADMINISTRADOR]: 'POST',
      },
      '/api/usuarios/:id/administrador-plataforma': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/:idUsuario/administrador-plataforma/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/:idUsuario/administrador-plataforma/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      //usuarios
      '/api/usuarios': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET|POST',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET|POST',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/usuarios/:id': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/usuarios/cuenta/ciudadania': {
        [RolEnum.ADMINISTRADOR]: 'POST',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'POST',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'POST',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/usuarios/:id/activacion': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/usuarios/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/usuarios/:id/restauracion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/usuarios/grupos/:idGrupo/excluidos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/parametros/:grupo/listado': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/autorizacion/permisos': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/usuarios/cuenta/perfil': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/usuarios/contrastar': {
        [RolEnum.ADMINISTRADOR]: 'POST',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'POST',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'POST',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/usuarios/:id/inactivacion/:idEntidad': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/usuarios/:id/activacion/:idEntidad': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      //entidades
      '/api/entidades': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/entidades/:idEntidad': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'DELETE',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'DELETE',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH|DELETE',
      },
      '/api/entidades/:idEntidad/activar': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/entidades/:idEntidad/inactivar': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'PATCH',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/entidades/unidad': {
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'POST',
      },
      '/api/entidades/:idEntidad/unidad': {
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'PATCH',
      },
      '/api/entidades/:idEntidad/imagenes': {
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
      },
      '/api/entidades/listado/entidades': {
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/entidades/:idEntidad/unidades': {
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.SUPERVISOR]: 'PATCH',
      },
      '/api/entidades/:idEntidad/raiz': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      // configuracion de pagos y facturacion
      '/api/entidades/pago/configuracion': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/entidades/pago/activar-estado': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/entidades/pago/inactivar-estado': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/entidades/agencias': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      // Catálogo de Entidades
      '/api/catalogo-entidades': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
      },
      '/api/catalogo-entidades/sincronizar': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'POST',
      },
      '/api/catalogo-entidades/habilitar': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'POST',
      },
      // Credenciales
      '/api/credenciales': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/credenciales/listar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/credenciales/:idCredencial': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|PATCH',
      },
      '/api/credenciales/certificado': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/credenciales/certificado/:idCredencial': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/credenciales/:idCredencial/publicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/credenciales/:idCredencial/despublicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/credenciales/:idCredencial/borrar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      // Peticiones
      '/api/peticiones': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/peticiones/ejecutar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/peticiones/ejecutar-cifrado': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/peticiones/evaluar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/peticiones/:idPeticion': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|PATCH',
      },
      '/api/peticiones/:idPeticion/publicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/peticiones/:idPeticion/despublicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/peticiones/:idPeticion/borrar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/peticiones/:id/ejecutar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      // Archivo
      '/api/archivos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/archivos/:idArchivo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|PATCH|DELETE',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.OPERADOR]: 'GET',
      },
      '/api/archivos/:idArchivo/clonar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/archivos/solicitante/:idArchivo': {
        [RolEnum.SOLICITANTE]: 'GET',
      },
      // Formularios
      '/api/formularios': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/formularios/listar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/formularios/:idFormulario': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|PATCH|DELETE',
      },
      '/api/formularios/:idFormulario/cuerpo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/formularios/:idFormulario/publicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/formularios/:idFormulario/despublicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/formularios/:idFormulario/clonar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/formularios/:idFormulario/versionar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/formularios/crear-objeto': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/formularios/objetos/listar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/formularios/objeto/:idObjeto/activar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/formularios/objeto/:idObjeto/inactivar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/formularios/campos/listar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/formularios/:idFormulario/versiones': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/formularios/obtener/lista-iconos/google': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/formularios/:codigoFormulario/ultima-version': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/formularios/:idFormulario/validar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/formularios/:idFormulario/campos/listar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/formularios/:idFormulario/vista-pdf': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH|GET',
      },
      // Form - peticion
      '/api/form-peticiones/:id/opciones': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
        [RolEnum.SOLICITANTE]: 'POST',
        [RolEnum.OPERADOR]: 'POST',
      },
      '/api/form-peticiones/:id/ejecutar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
        [RolEnum.SOLICITANTE]: 'POST',
        [RolEnum.OPERADOR]: 'POST',
      },
      // Catálogo de Trámites
      '/api/catalogo-tramites/sincronizar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/catalogo-tramites': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/catalogo-tramites/habilitar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      // Trámites
      '/api/tramites': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/tramites/listar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramites/:idTramite/homologar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/tramites/:idTramite/configurar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/tramites/:idTramite': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|PATCH',
      },
      '/api/tramites/:idTramite/publicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/tramites/:idTramite/despublicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/tramites/:idTramite/borrar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/tramites/:idTramite/flujos/:idFlujo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramites/disponibles/plataforma': {
        [RolEnum.SOLICITANTE]: 'GET',
      },
      // Grupos
      '/api/grupos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/grupos/:idGrupo/usuario-rol': {
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/grupos/listar/todos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/grupos/:idGrupo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|PATCH',
      },
      '/api/grupos/:idGrupo/usuarios': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/grupos/:idGrupo/publicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/grupos/:idGrupoUsuario/desasignacion': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/grupos/:idGrupo/despublicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/grupos/:idGrupo/borrar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/grupos/nombre/:nombreGrupo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      // flujos
      '/api/flujos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/flujos/:idFlujo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH|GET',
      },
      '/api/flujos/:idFlujo/versiones': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/flujos/:idFlujo/clonar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/flujos/:idFlujo/versionar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/flujos/:idFlujo/publicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/flujos/:idFlujo/despublicar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/flujos/:idFlujo/validar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/flujos/:idFlujo/borrar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/flujos/:idFlujo/guardar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/flujos/nodos/:idNodo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/flujos/campos/:idNodo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/flujos/campos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/flujos/:idFormulario/campos': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/flujos/:idNodo/siguientes': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/flujos/:idNodo/anteriores': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/flujos/nodos/:idNodo/conexion-valida': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/flujos/:idFlujo/ultima-version/:idTramite': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      // Nodos
      '/api/nodos/:idFlujo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|POST',
      },
      '/api/nodos/:idNodo/configuracion': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/nodos/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/nodos/:idNodo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      // Conexiones
      '/api/conexiones/:idNodo': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/conexiones/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      // Tramites - certificaciones
      '/api/tramites-certificaciones/:idTramite': {
        [RolEnum.SOLICITANTE]: 'POST',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/reasignar': {
        [RolEnum.SUPERVISOR]: 'PATCH',
      },
      '/api/tramites-certificaciones/seguimiento': {
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/firmar': {
        [RolEnum.OPERADOR]: 'GET',
      },
      '/firmar/certificados-pdf': {
        [RolEnum.OPERADOR]: 'POST',
      },
      '/firmar/certificados-pdf/:idTramiteCertificacion': {
        [RolEnum.OPERADOR]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/paso-actual': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/paso-detalle/:idTramitePaso':
        {
          [RolEnum.OPERADOR]: 'GET',
          [RolEnum.SOLICITANTE]: 'GET',
          [RolEnum.SUPERVISOR]: 'GET',
          [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        },
      '/api/tramites-certificaciones/listar/:idTramite': {
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/eliminar': {
        [RolEnum.SOLICITANTE]: 'PATCH',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/guardar-detalle': {
        [RolEnum.OPERADOR]: 'POST',
        [RolEnum.SOLICITANTE]: 'POST',
        [RolEnum.SUPERVISOR]: 'POST',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/guardar-temporal':
        {
          [RolEnum.OPERADOR]: 'POST',
          [RolEnum.SOLICITANTE]: 'POST',
          [RolEnum.SUPERVISOR]: 'POST',
          [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/ejecutar-accion': {
        [RolEnum.OPERADOR]: 'POST',
        [RolEnum.SOLICITANTE]: 'POST',
        [RolEnum.SUPERVISOR]: 'POST',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/aprobar': {
        [RolEnum.OPERADOR]: 'POST',
        [RolEnum.SOLICITANTE]: 'POST',
        [RolEnum.SUPERVISOR]: 'POST',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      //end-Ponit para listar solicitudes del usuario que inicio la solicitud
      '/api/tramites-certificaciones/mis-tramites/solicitante': {
        [RolEnum.SOLICITANTE]: 'GET',
      },
      '/api/tramites-certificaciones/mis-tramites/bandejas': {
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/tramites/pendientes': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
      },
      //end-point para listar solicitudes derivadas a grupos
      '/api/tramites-certificaciones/tramites/solicitudes': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
      },
      '/api/tramites-certificaciones/tramites/concluidos': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
      },
      '/api/tramites-certificaciones/tramites/rechazados': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
      },
      '/api/tramites-certificaciones/tramites/fallidos': {
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/reclamar-paso': {
        [RolEnum.OPERADOR]: 'PATCH',
        [RolEnum.SUPERVISOR]: 'PATCH',
      },
      '/api/tramites-certificaciones/obtener-recorrido/:idTramiteCertificacion':
        {
          [RolEnum.OPERADOR]: 'GET',
          [RolEnum.SOLICITANTE]: 'GET',
          [RolEnum.SUPERVISOR]: 'GET',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/pagar': {
        [RolEnum.SOLICITANTE]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/continuar-pago-exitoso':
        {
          [RolEnum.SOLICITANTE]: 'PATCH',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/estado-pago': {
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/verificar-estado-pago':
        {
          [RolEnum.SOLICITANTE]: 'GET',
          [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/ver-certificados-pdf':
        {
          [RolEnum.OPERADOR]: 'GET',
          [RolEnum.SOLICITANTE]: 'GET',
          [RolEnum.SUPERVISOR]: 'GET',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/bitacoras': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/formularios': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/formulario-pdf': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/firmar': {
        [RolEnum.OPERADOR]: 'PATCH',
        [RolEnum.SOLICITANTE]: 'PATCH',
        [RolEnum.SUPERVISOR]: 'PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/form-peticiones/:idPeticion':
        {
          [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
          [RolEnum.SOLICITANTE]: 'POST',
          [RolEnum.OPERADOR]: 'POST',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/form-peticiones/:idPeticion/opciones':
        {
          [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
          [RolEnum.SOLICITANTE]: 'POST',
          [RolEnum.OPERADOR]: 'POST',
        },
      // Tramite paso
      '/api/tramite-pasos/:idTramitePaso/estado-custom': {
        [RolEnum.OPERADOR]: 'PATCH',
        [RolEnum.SOLICITANTE]: 'PATCH',
      },
      '/api/tramite-pasos/:idTramitePaso/obtener-paso-pdf': {
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramite-pasos/tramite/respaldo': {
        [RolEnum.OPERADOR]: 'POST',
        [RolEnum.SOLICITANTE]: 'POST',
      },
      '/api/tramite-pasos/:idTramitePaso/adjuntos': {
        [RolEnum.OPERADOR]: 'GET|PATCH',
        [RolEnum.SOLICITANTE]: 'GET|PATCH',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET|PATCH',
      },
      '/api/tramite-pasos/:idTramitePaso/pdf': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramite-pasos/:idTramitePaso/detalle-liquidacion': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/archivos/paso-tramite/:idTramitePaso/adjuntos': {
        [RolEnum.OPERADOR]: 'GET|PATCH',
        [RolEnum.SOLICITANTE]: 'GET|PATCH',
        [RolEnum.SUPERVISOR]: 'GET|PATCH',
      },
      '/api/tramites-certificaciones/reintentar/paso': {
        [RolEnum.SUPERVISOR]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/pasos-formulario':
        {
          [RolEnum.OPERADOR]: 'GET',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/guardar/temporal':
        {
          [RolEnum.OPERADOR]: 'POST',
          [RolEnum.SOLICITANTE]: 'POST',
          [RolEnum.SUPERVISOR]: 'POST',
        },
      '/api/unidades': {
        [RolEnum.SOLICITANTE]: 'GET',
      },
      '/api/tramites/listado/tramites/:idEntidad': {
        [RolEnum.SOLICITANTE]: 'GET',
      },
      '/api/flujos/tramite/:idTramite': {
        [RolEnum.SOLICITANTE]: 'GET',
      },
      '/api/flujos/:idFlujo/exportar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/flujos/importar': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/observaciones': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramites-certificaciones/solicitudes': {
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/info': {
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramite-pasos/obtener-pasos-info/:idTramitePaso': {
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/liberar-ultimo-paso':
        {
          [RolEnum.SUPERVISOR]: 'PATCH',
        },
      '/api/tramite-pasos/:idTramitePaso/obtener-info-pago': {
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.OPERADOR]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramite-pasos/:idTramitePaso/certificado-pdf': {
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/derivar-siguiente-paso':
        {
          [RolEnum.SUPERVISOR]: 'PATCH',
        },
      '/api/tramites-certificaciones/:idTramiteCertificacion/forzar-paso/:idTramitePaso':
        {
          [RolEnum.SUPERVISOR]: 'PATCH',
        },
      '/api/dashboard/entidad': {
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/dashboard/operador': {
        [RolEnum.OPERADOR]: 'GET',
      },
      '/api/dashboard/supervisor': {
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/ejecutar': {
        [RolEnum.SOLICITANTE]: 'POST',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/anular': {
        [RolEnum.SOLICITANTE]: 'POST',
      },
      '/api/tramite-pasos/:idTramitePaso/motivo-anulacion': {
        [RolEnum.SUPERVISOR]: 'GET',
        [RolEnum.SOLICITANTE]: 'GET',
        [RolEnum.OPERADOR]: 'GET',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/tramite-paso/:idTramitePaso':
        {
          [RolEnum.SUPERVISOR]: 'GET',
        },
      '/api/tramites-certificaciones/reclamar-certificados': {
        [RolEnum.OPERADOR]: 'PATCH',
      },
      '/api/tramites-certificaciones/:idTramiteCertificacion/reasignar-agencias':
        {
          [RolEnum.SUPERVISOR]: 'PATCH',
        },
      '/api/tramites-certificaciones/firmar/certificados-pdf/:idTramiteCertificacion':
        {
          [RolEnum.OPERADOR]: 'POST',
        },
      '/api/tramites-certificaciones/firmar/certificados-pdf': {
        [RolEnum.OPERADOR]: 'POST',
      },
      //PLANTILLAS
      '/api/plantillas': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/plantillas/:id': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
      },
      '/api/plantillas/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'PATCH',
      },
      '/api/entidades/listado/reportes': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/tramites/listar/publicados': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/reporte': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/reporte/fecha-refresco': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/usuarios/operadores': {
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
      '/api/reporte/csv/:tipo': {
        [RolEnum.ADMINISTRADOR_PLATAFORMA]: 'GET',
        [RolEnum.ADMINISTRADOR_ENTIDAD]: 'GET',
        [RolEnum.ADMINISTRADOR_UNIDAD]: 'GET',
        [RolEnum.SUPERVISOR]: 'GET',
      },
    }

    const registrarCasbin = async (
      valoresCasbin: CasbinValue,
      tipo: string
    ) => {
      for (const routePath of Object.keys(valoresCasbin)) {
        const rolNameList = Object.keys(valoresCasbin[routePath])
        for (const rolName of rolNameList) {
          const action = valoresCasbin[routePath][rolName]
          const datosRegistro = new CasbinRule({
            ptype: 'p',
            v0: rolName,
            v1: routePath,
            v2: action,
            v3: tipo,
          })
          await queryRunner.manager.save(datosRegistro)
        }
      }
    }

    await registrarCasbin(frontendRoutes, 'frontend')
    await registrarCasbin(backendRoutes, 'backend')
  }

  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}

export type RouteItem = {
  [key: string]: string
}

export type CasbinValue = {
  [key: string]: RouteItem
}
