import { Modulo, Propiedades } from '@/core/authorization/entity/modulo.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { USUARIO_SISTEMA } from '@/common/constants'

export class modulo1611497480901 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      // MENU SECCION PRINCIPAL
      {
        nombre: 'Principal',
        url: '/principal',
        label: 'Principal',
        propiedades: {
          descripcion: 'Sección principal',
          orden: 1,
        },
        subMenus: [
          {
            nombre: 'inicio',
            url: '/admin/home',
            label: 'Inicio',
            propiedades: {
              icono: 'solar:home-angle-2-bold-duotone',
              descripcion: 'Inicio',
              orden: 1,
            },
          },
          {
            nombre: 'dashboard',
            url: '/admin/dashboard',
            label: 'Dashboard',
            propiedades: {
              icono: 'solar:widget-5-bold-duotone',
              descripcion: 'Dashboard',
              orden: 3,
            },
          },
        ],
      },
      // MENU SECCION FORMULARIOS
      {
        nombre: 'formularios',
        url: '/formularios',
        label: 'Documentos',
        propiedades: {
          descripcion: 'Sección de documentos',
          orden: 3,
        },
        subMenus: [
          {
            nombre: 'formularios',
            url: '/admin/formularios',
            label: 'Documentos',
            propiedades: {
              icono: 'solar:document-text-bold-duotone',
              descripcion: 'Gestión de documentos',
              orden: 1,
            },
          },
          {
            nombre: 'credenciales',
            url: '/admin/credenciales',
            label: 'Credenciales',
            propiedades: {
              icono: 'solar:key-bold-duotone',
              descripcion: 'Gestión de credenciales',
              orden: 2,
            },
          },
          {
            nombre: 'servicios',
            url: '/admin/peticiones',
            label: 'Servicios',
            propiedades: {
              icono: 'solar:server-minimalistic-bold-duotone',
              descripcion: 'Gestión de servicios',
              orden: 3,
            },
          },
        ],
      },
      // MENU SECCION TRAMITES
      {
        nombre: 'tramites',
        url: '/tramites',
        label: 'Trámites',
        propiedades: {
          descripcion: 'Sección de trámites',
          orden: 4,
        },
        subMenus: [
          {
            nombre: 'tramites',
            url: '/admin/tramites',
            label: 'Trámites',
            propiedades: {
              icono: 'solar:folder-with-files-bold-duotone',
              descripcion: 'Control de trámites de cada entidad',
              orden: 1,
            },
          },
          {
            nombre: 'flujos',
            url: '/admin/flujos',
            label: 'Flujos',
            propiedades: {
              icono: 'solar:share-bold-duotone',
              descripcion: 'Gestión de flujos',
              orden: 2,
            },
          },
          {
            nombre: 'certificados',
            url: '/admin/certificados',
            label: 'Firma digital',
            propiedades: {
              icono: 'solar:diploma-bold-duotone',
              descripcion: 'Lista de certificados digitales de unidad',
              orden: 3,
            },
          },
        ],
      },
      //MENU ADMINISTRACION
      {
        nombre: 'administracion',
        url: '/administracion',
        label: 'Organización',
        propiedades: {
          descripcion: 'Sección de organización',
          orden: 2,
        },
        subMenus: [
          {
            nombre: 'entidades',
            url: '/admin/entidades',
            label: 'Entidades',
            propiedades: {
              icono: 'solar:buildings-2-bold-duotone',
              descripcion: 'Gestión de entidades',
              orden: 1,
            },
          },
          {
            nombre: 'usuarios',
            url: '/admin/usuarios',
            label: 'Usuarios',
            propiedades: {
              icono: 'solar:shield-user-bold-duotone',
              descripcion: 'Control de usuarios del sistema',
              orden: 2,
            },
          },
          {
            nombre: 'grupos',
            url: '/admin/grupos',
            label: 'Grupos',
            propiedades: {
              icono: 'solar:widget-3-bold-duotone',
              descripcion: 'Control de grupos para cada flujo',
              orden: 4,
            },
          },
          {
            nombre: 'usuarios-administradores',
            url: '/admin/usuarios-administradores',
            label: 'Usuarios',
            propiedades: {
              icono: 'solar:shield-user-bold-duotone',
              descripcion: 'Control de usuarios administradores de plataforma',
              orden: 5,
            },
          },
        ],
      },
      {
        nombre: 'solicitudes',
        url: '/solicitudes',
        label: 'Solicitudes',
        propiedades: {
          descripcion: 'Sección de solicitudes',
          orden: 6,
        },
        subMenus: [
          {
            nombre: 'solicitudes',
            url: '/admin/solicitudes',
            label: 'Solicitudes',
            propiedades: {
              icono: 'solar:clipboard-list-bold-duotone',
              descripcion:
                'Gestión de trámites nuevos derivados a un grupo de usuarios',
              orden: 1,
            },
          },
          {
            nombre: 'pendientes',
            url: '/admin/pendientes',
            label: 'Pendientes',
            propiedades: {
              icono: 'solar:clipboard-add-bold-duotone',
              descripcion: 'Gestión de solucitudes de trámites pendientes',
              orden: 3,
            },
          },
          {
            nombre: 'concluidos',
            url: '/admin/concluidos',
            label: 'Concluídos',
            propiedades: {
              icono: 'solar:clipboard-check-bold-duotone',
              descripcion: 'Gestión de solucitudes de trámites concluidos',
              orden: 4,
            },
          },
          {
            nombre: 'rechazados',
            url: '/admin/rechazados',
            label: 'Rechazados',
            propiedades: {
              icono: 'solar:clipboard-remove-bold-duotone',
              descripcion: 'Gestión de solucitudes de trámites rechazados',
              orden: 5,
            },
          },
          {
            nombre: 'fallidos',
            url: '/admin/fallidos',
            label: 'Fallidos',
            propiedades: {
              icono: 'solar:danger-triangle-bold-duotone',
              descripcion: 'Gestión de solucitudes de trámites fallidos',
              orden: 6,
            },
          },
          {
            nombre: 'seguimiento',
            url: '/admin/seguimiento',
            label: 'Seguimiento',
            propiedades: {
              icono: 'solar:routing-3-bold-duotone',
              descripcion: 'Seguimiento de los trámites de los solicitantes',
              orden: 7,
            },
          },
          {
            nombre: 'para-firma',
            url: '/admin/para-firma',
            label: 'Para firma',
            propiedades: {
              icono: 'ic:baseline-fingerprint',
              descripcion: 'Bandeja para firmar certificados',
              orden: 8,
            },
          },
        ],
      },
      {
        nombre: 'metricas',
        url: '/metricas',
        label: 'Métricas',
        propiedades: {
          descripcion: 'Sección de métricas del sistema',
          orden: 7,
        },
        subMenus: [
          {
            nombre: 'reportes',
            url: '/admin/reportes',
            label: 'Reportes',
            propiedades: {
              icono: 'solar:chart-bold-duotone',
              descripcion: 'Generación de reportes de la entidad',
              orden: 1,
            },
          },
        ],
      },
    ]

    for (const item of items) {
      const propiedades: Propiedades = {
        orden: item.propiedades.orden,
        descripcion: item.propiedades.descripcion,
      }
      const modulo = await queryRunner.manager.save(
        new Modulo({
          nombre: item.nombre,
          url: item.url,
          label: item.label,
          propiedades: propiedades,
          estado: 'ACTIVO',
          transaccion: 'SEEDS',
          usuarioCreacion: USUARIO_SISTEMA,
        })
      )

      for (const subMenu of item.subMenus) {
        const propiedad: Propiedades = {
          icono: subMenu.propiedades.icono,
          descripcion: subMenu.propiedades.descripcion,
          orden: subMenu.propiedades.orden,
        }
        await queryRunner.manager.save(
          new Modulo({
            nombre: subMenu.nombre,
            url: subMenu.url,
            label: subMenu.label,
            idModulo: modulo.id,
            propiedades: propiedad,
            estado: 'ACTIVO',
            transaccion: 'SEEDS',
            usuarioCreacion: USUARIO_SISTEMA,
          })
        )
      }
    }
  }

  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
