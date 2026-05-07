import { PaginacionTramiteDto } from '@/application/tramite/dto'
import { TramiteCertificacionRepository } from '@/application/tramite/repository/tramite-certificacion.repository'
import { BaseService } from '@/common/base'
import { SesionDto } from '@/common/dto/sesion.dto'
import { Injectable, NotFoundException } from '@nestjs/common'
import { WidgetDashboard } from '../constants'
import dayjs from 'dayjs'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { RolEnum } from '@/core/authorization/rol.enum'
import { NotificacionesDto } from '../dto'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { filtrosBandejaSolicitante } from '@/application/tramite/constants'
import { Messages } from '@/common/constants/response-messages'

@Injectable()
export class DashboardService extends BaseService {
  constructor(
    private readonly tramiteCertificacionRepository: TramiteCertificacionRepository,
    private readonly usuarioRolRepository: UsuarioRolRepository,
    private readonly entidadArbolService: EntidadArbolService
  ) {
    super()
  }

  async listar(paginacionQueryDto: PaginacionTramiteDto, session: SesionDto) {
    // Verificación del usuario y rol
    const usuarioRol = await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum
    )
    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const bandejas = ['pendientes', 'concluidos', 'rechazados']

    const promises = bandejas.map(async (bandeja) => {
      const idUsuario = session.usuarioAuditoria
      const { camino, estados } = filtrosBandejaSolicitante[bandeja]
      return await this.tramiteCertificacionRepository.obtenerTramitesSolicitante(
        paginacionQueryDto,
        {
          idUsuario,
          camino,
          estados,
        }
      )
    })

    const [tramitesPendientes, tramitesConcluidos, tramitesRechazados] =
      await Promise.all(promises)

    const notificacionesPendientes: Partial<NotificacionesDto>[] = []
    const notificacionesConcluidos: Partial<NotificacionesDto>[] = []
    const notificacionesRechazados: Partial<NotificacionesDto>[] = []
    tramitesPendientes[0].map((item) => {
      const accion = item.tramitePasoActual.idUsuarioRol === usuarioRol.id
      const data: Partial<NotificacionesDto> | null = {}
      data.metadata = {
        tipo: 'text_snippet',
        fecha: `${dayjs(item.fechaCreacion).format('DD/MM/YYYY - HH:mm:ss')}`,
        titulo: `${item.tramite.nombre.toUpperCase()}`,
        subtitulo: `${item.tramite.descripcion}`,
        entidad: item.tramite.entidad.nombre,
      }
      if (accion) {
        data.metadata.estado = 'NUEVO'
        data.codigo = `${item.id}`
      }
      notificacionesPendientes.push(data)
    })
    tramitesConcluidos[0].map((item) => {
      const data: Partial<NotificacionesDto> | null = {}
      data.metadata = {
        tipo: 'task',
        fecha: `${dayjs(item.fechaCreacion).format('DD/MM/YYYY - HH:mm:ss')}`,
        titulo: `${item.tramite.nombre.toUpperCase()}`,
        subtitulo: `${item.tramite.descripcion}`,
        entidad: item.tramite.entidad.nombre,
      }
      data.codigo = ''
      notificacionesConcluidos.push(data)
    })
    tramitesRechazados[0].map((item) => {
      const data: Partial<NotificacionesDto> | null = {}
      data.metadata = {
        tipo: 'subtitles_off',
        fecha: `${dayjs(item.fechaCreacion).format('DD/MM/YYYY - HH:mm:ss')}`,
        titulo: `${item.tramite.nombre.toUpperCase()}`,
        subtitulo: `${item.tramite.descripcion}`,
        entidad: item.tramite.entidad.nombre,
      }
      data.codigo = ''
      notificacionesRechazados.push(data)
    })
    WidgetDashboard[1].notificaciones = notificacionesPendientes
    WidgetDashboard[1].total = tramitesPendientes[1]
    WidgetDashboard[2].notificaciones = notificacionesConcluidos
    WidgetDashboard[2].total = tramitesConcluidos[1]
    WidgetDashboard[3].notificaciones = notificacionesRechazados
    WidgetDashboard[3].total = tramitesRechazados[1]
    return WidgetDashboard
  }

  async obtenerDatosEntidad(idEntidad: string, fecha: Date) {
    const fechaInicio = dayjs(fecha).startOf('month').toDate()
    const fechaFin = dayjs(fecha).endOf('month').toDate()

    const entidadesHijas =
      await this.entidadArbolService.obtenerEntidadesHijas(idEntidad)
    const idsEntidadesHijas = entidadesHijas.map((cierre) => cierre.id)

    const frecuencia =
      await this.tramiteCertificacionRepository.obtenerFrecuenciasConcluidosPorIntervalo(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )

    // Para el gráfico de torta se muestran los más frecuentes
    const TOP = 5
    const populares =
      await this.tramiteCertificacionRepository.obtenerPopularesPorIntervalo(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )

    const topResultados = populares.slice(0, TOP)
    const otros = populares.slice(TOP)
    const otrosCantidad = otros.reduce(
      (acumulador, item) => acumulador + Number(item.cantidad),
      0
    )
    if (otrosCantidad > 0) {
      topResultados.push({ nombre: 'otros', cantidad: otrosCantidad })
    }

    // Widgets
    const concluidos =
      (await this.tramiteCertificacionRepository.contarTramitesConcluidosPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )) ?? 0

    const enCurso =
      (await this.tramiteCertificacionRepository.contarTramitesEnCursoPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )) ?? 0

    const rechazados =
      (await this.tramiteCertificacionRepository.contarTramitesRechazadosPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )) ?? 0

    const total = concluidos + enCurso + rechazados
    const widgets = [
      {
        nombre: 'Trámites en curso',
        cantidad: enCurso,
        icono: 'solar:clipboard-text-bold-duotone',
      },
      {
        nombre: 'Trámites concluidos',
        cantidad: concluidos,
        icono: 'solar:clipboard-check-bold-duotone',
      },
      {
        nombre: 'Trámites rechazados',
        cantidad: rechazados,
        icono: 'solar:clipboard-remove-bold-duotone',
      },
      {
        nombre: 'Trámites totales',
        cantidad: total,
        icono: 'solar:clipboard-bold-duotone',
      },
    ]

    return {
      frecuencia: frecuencia,
      populares: topResultados,
      widgets: widgets,
    }
  }

  async obtenerDatosOperador(
    idEntidad: string,
    session: SesionDto,
    fecha: Date
  ) {
    const fechaInicio = dayjs(fecha).startOf('month').toDate()
    const fechaFin = dayjs(fecha).endOf('month').toDate()

    const entidadesHijas =
      await this.entidadArbolService.obtenerEntidadesHijas(idEntidad)
    const idsEntidadesHijas = entidadesHijas.map((cierre) => cierre.id)

    const frecuencia =
      await this.tramiteCertificacionRepository.obtenerFrecuenciasSolicitudesPorIntervalo(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )

    // Gráfico de torta
    const usuarioRol = await this.usuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum
    )

    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const populares =
      await this.tramiteCertificacionRepository.obtenerGruposTramitesYSolicitudes(
        idsEntidadesHijas,
        usuarioRol.id,
        fechaInicio,
        fechaFin
      )

    // Widgets
    const concluidos =
      await this.tramiteCertificacionRepository.contarTramitesConcluidosPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin,
        usuarioRol.id
      )

    const enCurso =
      await this.tramiteCertificacionRepository.contarTramitesEnCursoPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin,
        usuarioRol.id
      )

    const paraFirma =
      await this.tramiteCertificacionRepository.contarTramitesParaFirmaPorEntidades(
        idsEntidadesHijas,
        usuarioRol.id
      )

    const rechazados =
      await this.tramiteCertificacionRepository.contarTramitesRechazadosPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin,
        undefined,
        usuarioRol.id
      )

    const atendidos =
      await this.tramiteCertificacionRepository.contarTramitesAtendidosPorEntidadOperador(
        idsEntidadesHijas,
        session.usuarioAuditoria,
        usuarioRol.id,
        fechaInicio,
        fechaFin
      )

    const widgets = [
      {
        nombre: 'Trámites atendidos',
        cantidad: atendidos ?? 0,
        icono: 'solar:bill-check-bold-duotone',
      },
      {
        nombre: 'Trámites en curso',
        cantidad: enCurso ?? 0,
        icono: 'solar:clipboard-text-bold-duotone',
      },
      {
        nombre: 'Trámites para firma',
        cantidad: paraFirma,
        icono: 'solar:document-add-bold-duotone',
      },
      {
        nombre: 'Trámites concluidos',
        cantidad: concluidos ?? 0,
        icono: 'solar:clipboard-check-bold-duotone',
      },
      {
        nombre: 'Trámites rechazados',
        cantidad: rechazados ?? 0,
        icono: 'solar:clipboard-remove-bold-duotone',
      },
    ]

    return { widgets, frecuencia, populares }
  }

  async obtenerDatosSupervisor(
    idEntidad: string,
    usuarioAuditoria: string,
    fecha: Date
  ) {
    const fechaInicio = dayjs(fecha).startOf('month').toDate()
    const fechaFin = dayjs(fecha).endOf('month').toDate()

    const entidadesHijas =
      await this.entidadArbolService.obtenerEntidadesHijas(idEntidad)
    const idsEntidadesHijas = entidadesHijas.map((cierre) => cierre.id)

    // Obtener fallas del último mes
    const frecuencia =
      await this.tramiteCertificacionRepository.obtenerFrecuenciasDeFallasPorIntervalo(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )

    // Obtener los trámites que presentan más fallas
    const TOP = 5
    const populares =
      await this.tramiteCertificacionRepository.obtenerGruposTramitesYFallas(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )

    const topResultados = populares.slice(0, TOP)
    const otros = populares.slice(TOP)
    const otrosCantidad = otros.reduce(
      (acumulador, item) => acumulador + Number(item.cantidad),
      0
    )
    if (otrosCantidad > 0) {
      topResultados.push({ nombre: 'otros', cantidad: otrosCantidad })
    }

    // Widgets
    const fallidos =
      await this.tramiteCertificacionRepository.contarTramitesFallidosPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )

    const atendidos =
      await this.tramiteCertificacionRepository.contarTramitesAtendidosPorEntidadSupervisor(
        idsEntidadesHijas,
        usuarioAuditoria,
        fechaInicio,
        fechaFin
      )

    const liberados =
      await this.tramiteCertificacionRepository.contarTramitesLiberadosPorEntidades(
        idsEntidadesHijas,
        usuarioAuditoria,
        fechaInicio,
        fechaFin
      )

    const total =
      await this.tramiteCertificacionRepository.contarTramitesTotalesPorEntidades(
        idsEntidadesHijas,
        fechaInicio,
        fechaFin
      )

    const widgets = [
      {
        nombre: 'Trámites liberados',
        cantidad: liberados ?? 0,
        icono: 'solar:lock-keyhole-minimalistic-unlocked-bold-duotone',
      },
      {
        nombre: 'Trámites atendidos',
        cantidad: atendidos ?? 0,
        icono: 'solar:bill-check-bold-duotone',
      },
      {
        nombre: 'Trámites fallidos',
        cantidad: fallidos ?? 0,
        icono: 'solar:bill-cross-bold-duotone',
      },
      {
        nombre: 'Trámites totales',
        cantidad: total ?? 0,
        icono: 'solar:bill-list-bold-duotone',
      },
    ]

    return { frecuencia, populares: topResultados, widgetsEntidad: widgets }
  }
}
