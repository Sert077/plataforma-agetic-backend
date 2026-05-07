import {
  PrimeraSeccionType,
  SegundaSeccionType,
  CuartaSeccionType,
  QuintaSeccionType,
  REPORTE_TODOS,
  TipoGestionEnum,
  TerceraSeccionType,
} from '../constant'
import { ReporteStrategy } from '../interface/reporte.interface'
import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { ReporteRepository } from '../repository/reporte.repository'
import { SesionDto } from '@/common/dto/sesion.dto'
import { ReporteDto } from '../dto/reporte.dto'
import { EntityManager } from 'typeorm'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { Messages } from '@/common/constants/response-messages'
import { BaseService } from '@/common/base'
import { formatearDuracion } from '../util/formatear-duracion'
import { promedioSuma } from '../util/formatear-duracion'
import dayjs from 'dayjs'
import { EntidadService } from '@/application/entidad/service/entidad.service'

@Injectable()
export class ReporteUnidadStrategy
  extends BaseService
  implements ReporteStrategy
{
  constructor(
    private readonly reporteRepository: ReporteRepository,
    private readonly entidadArbolService: EntidadArbolService,
    private readonly tramiteRepository: TramiteRepository,
    private readonly entidadService: EntidadService
  ) {
    super()
  }

  async obtenerFiltroUnidad(sesionDto: SesionDto, reporteDto: ReporteDto) {
    if (!sesionDto.idEntidad)
      throw new PreconditionFailedException(Messages.NOT_FOUND_ENTITY)

    reporteDto.agencias = reporteDto.entidades // Agencias o unidades de atención
    reporteDto.unidades = [sesionDto.idEntidad]

    const arbolEntidad = await this.entidadArbolService.obtenerArbol(
      sesionDto.idEntidad
    )
    const entidadRaiz = arbolEntidad.obtenerNodoRaiz()
    reporteDto.entidades = [entidadRaiz.obtenerIdEntidad()]

    return reporteDto
  }

  async obtenerPrimeraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const filtro = { ...reporteDto }
    const filtroUnidad = await this.obtenerFiltroUnidad(sesionDto, filtro)
    const { tipoGestion } = filtroUnidad

    const total = await this.reporteRepository.obtenerTotalTramites(
      filtroUnidad,
      transaccion
    )

    const tiempoPromConclusion =
      await this.reporteRepository.obtenerTiempoPromedioConclusion(
        filtroUnidad,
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
      filtroUnidad.tipoGestion = TipoGestionEnum.DIGITAL
      const tramitesDigital = await this.reporteRepository.obtenerTotalTramites(
        filtroUnidad,
        transaccion
      )

      const tiempoPromConclusionDigital =
        await this.reporteRepository.obtenerTiempoPromedioConclusion(
          filtroUnidad,
          transaccion
        )

      concluidosDigital = await this.reporteRepository.contarFinalizados(
        filtroUnidad,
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
        {
          label: 'Tiempo Prom. Conclusión (Digital)',
          valor: formatearDuracion(tiempoPromConclusionDigital),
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
      filtroUnidad.tipoGestion = TipoGestionEnum.ASISTIDO
      const tramitesAsistidos =
        await this.reporteRepository.obtenerTotalTramites(
          filtroUnidad,
          transaccion
        )

      const tiempoPromConclusionAsistido =
        await this.reporteRepository.obtenerTiempoPromedioConclusion(
          filtroUnidad,
          transaccion
        )

      concluidosAsistido = await this.reporteRepository.contarFinalizados(
        filtroUnidad,
        transaccion
      )

      const kpiAsistido = [
        {
          label: '% Trámites asistidos',
          valor:
            total === 0
              ? '0%'
              : Math.round((tramitesAsistidos / total) * 100).toString() + '%',
        },
        {
          label: 'Tiempo Prom. Conclusión (Asistido)',
          valor: formatearDuracion(tiempoPromConclusionAsistido),
        },
      ]
      kpiGeneral.push(...kpiAsistido)
    }

    // Tasa de conclusión de asistidos y digitales
    kpiGeneral.push({
      label: 'Tasa de Conclusión General',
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
  ): Promise<SegundaSeccionType> {
    const filtro = { ...reporteDto }
    const filtroUnidad = await this.obtenerFiltroUnidad(sesionDto, filtro)

    const resultado =
      await this.reporteRepository.obtenerCantidadPorAgenciaUnidadYTipo(
        filtroUnidad,
        transaccion
      )

    const grafica = {
      barChart: {
        xAxis: [
          {
            data: resultado.map(
              (r) =>
                `${r.nombreAgencia.substring(0, 30)} ${r.nombreAgencia.length > 30 ? '...' : ''}`
            ),
            scaleType: 'band',
          },
        ],
        series: [
          {
            data: resultado.map((r) => r.tramitesAsistidos),
            label: 'Asistidos',
            stack: 'stack',
            color: 'naranja',
          },
          {
            data: resultado.map((r) => r.tramitesDigitales),
            label: 'Digitales',
            stack: 'stack',
            color: 'morado',
          },
        ],
      },
    }

    const totalAgencias = resultado.filter((r) => r.totalTramites > 0).length
    const total = {
      nombreAgencia: 'TOTAL',
      totalTramites: promedioSuma(resultado, 'totalTramites'),
      tramitesAsistidos: promedioSuma(resultado, 'tramitesAsistidos'),
      tramitesDigitales: promedioSuma(resultado, 'tramitesDigitales'),
      porcentajeTramitesAsistidos: promedioSuma(
        resultado,
        'porcentajeTramitesAsistidos',
        totalAgencias
      ),
      porcentajeTramitesDigitales: promedioSuma(
        resultado,
        'porcentajeTramitesDigitales',
        totalAgencias
      ),
      porcentajeSobreTotalAgencia: promedioSuma(
        resultado,
        'porcentajeSobreTotalAgencia'
      ),
    }

    resultado.push(total)
    const tabla = {
      contenido: resultado.map((item) => ({
        nombreAgencia: item.nombreAgencia,
        totalTramites: item.totalTramites,
        tramitesAsistidos: `${item.tramitesAsistidos} (${item.porcentajeTramitesAsistidos}%)`,
        tramitesDigitales: `${item.tramitesDigitales} (${item.porcentajeTramitesDigitales}%)`,
        sobreTotalAgencia: `${item.porcentajeSobreTotalAgencia}%`,
      })),
      columnas: [
        { key: 'nombreAgencia', label: 'Agencia' },
        { key: 'totalTramites', label: 'Total trámites ' },
        { key: 'tramitesAsistidos', label: 'Trámites asistidos' },
        { key: 'tramitesDigitales', label: 'Trámites digitales' },
        { key: 'sobreTotalAgencia', label: '% Sobre total unidad' },
      ],
    }

    return { grafica, tabla } as SegundaSeccionType
  }

  async obtenerTerceraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const filtro = { ...reporteDto }
    const filtroUnidad = await this.obtenerFiltroUnidad(sesionDto, filtro)

    const result =
      await this.reporteRepository.rendimientoOperadorPorUnidadAgencia(
        filtroUnidad,
        transaccion
      )

    const grafica = {
      barChart: {
        yAxis: [
          { scaleType: 'band', data: result.map((r) => r.nombreUsuarioPaso) },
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
      operador: item.nombreUsuarioPaso,
      asignados: Number(item.asignados),
      concluidos: Number(item.concluidos),
      tiempoPromedio: formatearDuracion(Number(item.tiempoPromedio)),
      tasaConclusion:
        Number(item.concluidos) === 0
          ? '0%'
          : Math.round(
              (Number(item.concluidos) / Number(item.asignados)) * 100
            ).toString() + '%',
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

    return { grafica, tabla } as TerceraSeccionType
  }

  async obtenerCuartaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const filtroUnidad = await this.obtenerFiltroUnidad(sesionDto, filtro)
    const resultado = await this.reporteRepository.detalleTramites(filtroUnidad)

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
    const filtroUnidad = await this.obtenerFiltroUnidad(sesionDto, filtro)
    const resultado =
      await this.reporteRepository.tendenciasTemporales(filtroUnidad)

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
            label: 'Asitidos creados',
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
    if (!reporteDto.entidades.includes(REPORTE_TODOS)) {
      const entidades = await this.entidadService.obtenerEntidadesPorId(
        reporteDto.entidades,
        sesionDto.idEntidad,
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
