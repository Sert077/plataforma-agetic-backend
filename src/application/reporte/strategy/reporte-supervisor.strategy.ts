import { EntityManager } from 'typeorm'
import {
  PrimeraSeccionType,
  SegundaSeccionType,
  TerceraSeccionType,
  CuartaSeccionType,
  QuintaSeccionType,
  REPORTE_TODOS,
  TipoGestionEnum,
} from '../constant'
import { ReporteStrategy } from '../interface/reporte.interface'
import {
  ForbiddenException,
  Injectable,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '@/common/base'
import { ReporteRepository } from '../repository/reporte.repository'
import { ReporteDto } from '../dto/reporte.dto'
import { SesionDto } from '@/common/dto/sesion.dto'
import { Messages } from '@/common/constants/response-messages'
import { formatearDuracion } from '../util/formatear-duracion'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { promedioSuma } from '../util/formatear-duracion'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import dayjs from 'dayjs'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'

@Injectable()
export class ReporteSupervisorStrategy
  extends BaseService
  implements ReporteStrategy
{
  constructor(
    private readonly reporteRepository: ReporteRepository,
    private readonly entidadService: EntidadService,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly tramiteRepository: TramiteRepository
  ) {
    super()
  }

  async obtenerFiltroSupervisor(sesionDto: SesionDto, reporteDto: ReporteDto) {
    if (!sesionDto.idEntidad)
      throw new ForbiddenException(Messages.NOT_FOUND_ENTITY)

    reporteDto.agencias = [sesionDto.idEntidad] // agencia de atencion definida por el token

    const arbolEntidad = await this.entidadArbolService.obtenerArbol(
      sesionDto.idEntidad
    )
    const entidadRaiz = arbolEntidad.obtenerNodoRaiz()
    reporteDto.entidades = [entidadRaiz.obtenerIdEntidad()] // entidad definida por id agencia

    return reporteDto
  }

  async obtenerPrimeraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const filtro = { ...reporteDto }
    const filtroSupervisor = await this.obtenerFiltroSupervisor(
      sesionDto,
      filtro
    )
    const { tipoGestion } = filtroSupervisor
    const total = await this.reporteRepository.obtenerTotalTramites(
      filtroSupervisor,
      transaccion
    )

    const tiempoPromConclusion =
      await this.reporteRepository.obtenerTiempoPromedioConclusion(
        filtroSupervisor,
        transaccion
      )

    const kpiGeneral = [
      { label: 'Total trámites creados', valor: total.toString() },
      {
        label: 'Tiempo Prom. Conclusión (General)',
        valor: formatearDuracion(tiempoPromConclusion),
      },
    ]

    // Contadores trámites digitales
    let concluidosDigital = 0
    if (
      tipoGestion === TipoGestionEnum.DIGITAL ||
      tipoGestion === REPORTE_TODOS
    ) {
      filtroSupervisor.tipoGestion = TipoGestionEnum.DIGITAL
      const tramitesDigital = await this.reporteRepository.obtenerTotalTramites(
        filtroSupervisor,
        transaccion
      )

      concluidosDigital = await this.reporteRepository.contarFinalizados(
        filtro,
        transaccion
      )
      const kpiDigital = [
        {
          label: '% Trámites digitales',
          valor:
            total === 0
              ? '0%'
              : Math.round((tramitesDigital / total) * 100).toString() + '%',
        },
      ]
      kpiGeneral.push(...kpiDigital)
    }

    // Contadores trámites asistidos
    let concluidosAsistido = 0
    if (
      tipoGestion === TipoGestionEnum.ASISTIDO ||
      tipoGestion === REPORTE_TODOS
    ) {
      filtroSupervisor.tipoGestion = TipoGestionEnum.ASISTIDO
      const tramitesAsistido =
        await this.reporteRepository.obtenerTotalTramites(
          filtroSupervisor,
          transaccion
        )

      concluidosAsistido = await this.reporteRepository.contarFinalizados(
        filtro,
        transaccion
      )

      const kpiAsistido = [
        {
          label: '% Trámites asistidos',
          valor:
            total === 0
              ? '0%'
              : Math.round((tramitesAsistido / total) * 100).toString() + '%',
        },
      ]
      kpiGeneral.push(...kpiAsistido)
    }

    // Tasa de conclusión de asistidos y digitales
    kpiGeneral.push({
      label: 'Tasa de Conclusión',
      valor:
        total === 0
          ? '0%'
          : Math.round(
              ((concluidosAsistido + concluidosDigital) / total) * 100
            ).toString() + '%',
    })

    return { kpi: kpiGeneral } as PrimeraSeccionType
  }

  async obtenerSegundaSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const filtro = { ...reporteDto }
    const filtroSupervisor = await this.obtenerFiltroSupervisor(
      sesionDto,
      filtro
    )

    const result =
      await this.reporteRepository.rendimientoOperadorPorUnidadAgencia(
        filtroSupervisor,
        transaccion
      )

    const grafica = {
      barChart: {
        layout: 'horizontal',
        yAxis: [
          {
            scaleType: 'band',
            data: result.map(
              (r) =>
                `${r.nombreUsuarioPaso.substring(0, 30)} ${r.nombreUsuarioPaso.length > 30 ? '...' : ''}`
            ),
          },
        ],
        series: [
          {
            data: result.map((r) => r.asignados),
            label: 'Numero de Trámites Gestionados',
            color: 'guindo',
          },
          {
            data: result.map((r) =>
              r.tiempoPromedio !== null
                ? +(r.tiempoPromedio / 86400).toFixed(2)
                : 0
            ),
            label: 'Tiempo Promedio',
            color: 'lila',
            valueFormatter: ' días',
          },
        ],
      },
    }

    const promedio = {
      nombreUsuarioPaso: 'TOTAL',
      asignados: promedioSuma(result, 'asignados'),
      concluidos: promedioSuma(result, 'concluidos'),
      tiempoPromedio: promedioSuma(result, 'tiempoPromedio'),
    }
    result.push(promedio)

    const contenido: any = result.map((item) => ({
      operador: item.nombreUsuarioPaso ?? '-',
      asignados: Number(item.asignados),
      concluidos: Number(item.concluidos),
      tiempoPromedio: formatearDuracion(Number(item.tiempoPromedio)),
      tasaConclusion:
        Number(item.asignados) === 0
          ? '0%'
          : Math.round(
              (Number(item.concluidos) / Number(item.asignados)) * 100
            ) + '%',
    }))

    const tabla = {
      contenido,
      columnas: [
        { key: 'operador', label: 'Operador' },
        { key: 'asignados', label: 'Trámites Asignados' },
        { key: 'concluidos', label: 'Trámites Concluidos' },
        { key: 'tiempoPromedio', label: 'Tiempo Promedio' },
        { key: 'tasaConclusion', label: 'Tasa de Conclusión' },
      ],
    }

    return { grafica, tabla } as SegundaSeccionType
  }

  obtenerTerceraSeccion() {
    return {} as Promise<TerceraSeccionType>
  }

  async obtenerCuartaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const filtroSupervisor = await this.obtenerFiltroSupervisor(
      sesionDto,
      filtro
    )
    const resultado =
      await this.reporteRepository.detalleTramites(filtroSupervisor)

    const normalizarEstado = (estado: string) =>
      estado === 'ACTIVO' || estado === 'BORRADOR' ? 'PENDIENTE' : estado

    const contenido = resultado.map((item) => ({
      codigoTramite: item.codigoTramiteCertificacion,
      nombreSolicitante: item.nombreSolicitante,
      nombreTramite: item.nombreTramite,
      nombreAgencia: item.nombreAgencia,
      nombreUsuarioPaso: item.nombreUsuarioPaso ? item.nombreUsuarioPaso : '-',
      estadoEditablePaso: item.estadoEditablePaso,
      estadoGeneral: normalizarEstado(item.estadoGeneral),
      tipoGestion: item.tipoGestion,
      fechaCreacion: item.fechaCreacion
        ? dayjs(item.fechaCreacion).format('DD/MM/YYYY')
        : '-',
      fechaConclusion: item.fechaConclusion
        ? dayjs(item.fechaConclusion).format('DD/MM/YYYY')
        : '-',
      duracion: formatearDuracion(item.tiempoConclusion),
    }))

    const tabla = {
      columnas: [
        { key: 'codigoTramite', label: 'Código de Trámite' },
        { key: 'nombreSolicitante', label: 'Nombre del Solicitante' },
        { key: 'nombreTramite', label: 'Nombre del Trámite' },
        { key: 'nombreAgencia', label: 'Agencia/Unidad' },
        { key: 'nombreUsuarioPaso', label: 'Operador actual' },
        { key: 'estadoEditablePaso', label: 'Etapa Flujo Actual' },
        { key: 'estadoGeneral', label: 'Estado General' },
        { key: 'tipoGestion', label: 'Tipo de Gestión' },
        { key: 'fechaCreacion', label: 'Fecha de Creación' },
        { key: 'fechaConclusion', label: 'Fecha de Conclusión' },
        { key: 'duracion', label: 'Tiempo transcurrido' },
      ],
      contenido,
    }

    return { grafica: {}, tabla: tabla } as CuartaSeccionType
  }

  async obtenerQuintaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const filtroSupervisor = await this.obtenerFiltroSupervisor(
      sesionDto,
      filtro
    )

    const resultado =
      await this.reporteRepository.tendenciasTemporales(filtroSupervisor)

    const grafica = {
      lineChart: {
        xAxis: [{ data: resultado.map((r) => r.mes), scaleType: 'point' }],
        series: [
          {
            data: resultado.map((r) => r.totalCreados),
            label: 'Total creados',
            color: 'naranja',
          },
          {
            data: resultado.map((r) => r.digitalesCreados),
            label: 'Digitales creados',
            color: 'morado',
          },
          {
            data: resultado.map((r) => r.asistidosCreados),
            label: 'Asistidos creados',
            color: 'verde',
          },
          {
            data: resultado.map((r) => r.totalConcluidos),
            label: 'Total concluidos',
            color: 'morado_light',
          },
        ],
      },
    }
    const total = {
      mes: 'TOTAL PERIODO',
      totalCreados: promedioSuma(resultado, 'totalCreados'),
      digitalesCreados: promedioSuma(resultado, 'digitalesCreados'),
      asistidosCreados: promedioSuma(resultado, 'asistidosCreados'),
      totalConcluidos: promedioSuma(resultado, 'totalConcluidos'),
    }
    resultado.push(total)

    const tabla = {
      contenido: resultado,
      columnas: [
        { key: 'mes', label: 'Mes' },
        { key: 'totalCreados', label: 'Total trámites creados ' },
        { key: 'digitalesCreados', label: 'Trámites digitales creados' },
        { key: 'asistidosCreados', label: 'Trámites asistidos creados' },
        { key: 'totalConcluidos', label: 'Trámites concluidos' },
      ],
    }

    return { grafica, tabla } as QuintaSeccionType
  }

  async validarReporte(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    // Validar entidades que existan y de profundidad = 1
    if (!reporteDto.entidades.includes(REPORTE_TODOS) && sesionDto.idEntidad) {
      const entidad = await this.entidadService.obtenerEntidad(
        sesionDto.idEntidad
      )
      const arbolEntidad = await this.entidadArbolService.obtenerEntidadPadre(
        entidad.id
      )
      const entidades = await this.entidadService.obtenerEntidadesPorId(
        reporteDto.entidades,
        entidad.cierresDescendientes[0]?.profundidad === 1
          ? sesionDto.idEntidad
          : arbolEntidad.id,
        'unidad',
        transaccion
      )

      const entidadesProfundidad = await entidades.filter(
        (entidad) => entidad.cierresDescendientes[0]?.profundidad >= 1
      )

      if (entidades.length !== entidadesProfundidad.length)
        throw new PreconditionFailedException(
          'Verifique las entidades ingresadas'
        )
    }

    if (!reporteDto.tramites.includes(REPORTE_TODOS)) {
      //  Validar que exista los tramites
      const tramites = await this.tramiteRepository.buscarPorIds(
        reporteDto.tramites,
        transaccion
      )

      if (tramites.length !== reporteDto.tramites.length)
        throw new PreconditionFailedException(
          'Verifique los trámites ingresados'
        )
    }
  }
}
