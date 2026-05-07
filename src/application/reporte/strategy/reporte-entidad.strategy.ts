import { Injectable, PreconditionFailedException } from '@nestjs/common'
import {
  PrimeraSeccionType,
  SegundaSeccionType,
  TerceraSeccionType,
  CuartaSeccionType,
  QuintaSeccionType,
  REPORTE_TODOS,
  TipoGestionEnum,
  ContenidoEntidadType,
} from '../constant'
import { ReporteStrategy } from '../interface/reporte.interface'
import { SesionDto } from '@/common/dto/sesion.dto'
import { ReporteDto } from '../dto/reporte.dto'
import { EntityManager } from 'typeorm'
import { ReporteRepository } from '../repository/reporte.repository'
import { Messages } from '@/common/constants/response-messages'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { BaseService } from '@/common/base'
import { promedioSuma } from '../util/formatear-duracion'
import { formatearDuracion } from '../util/formatear-duracion'
import { EntidadService } from '@/application/entidad/service/entidad.service'

@Injectable()
export class ReporteEntidadStrategy
  extends BaseService
  implements ReporteStrategy
{
  constructor(
    private readonly reporteRepository: ReporteRepository,
    private readonly tramiteRepository: TramiteRepository,
    private readonly entidadService: EntidadService
  ) {
    super()
  }

  async obtenerFiltroEntidad(sesionDto: SesionDto, reporteDto: ReporteDto) {
    if (!sesionDto.idEntidad)
      throw new PreconditionFailedException(Messages.NOT_FOUND_ENTITY)

    reporteDto.unidades = reporteDto.entidades
    reporteDto.entidades = [sesionDto.idEntidad]
    return await reporteDto
  }

  async obtenerPrimeraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const filtro = { ...reporteDto }
    const filtroEntidad = await this.obtenerFiltroEntidad(sesionDto, filtro)
    const { tipoGestion } = filtroEntidad

    const total = await this.reporteRepository.obtenerTotalTramites(
      filtroEntidad,
      transaccion
    )

    const tiempoPromConclusion =
      await this.reporteRepository.obtenerTiempoPromedioConclusion(
        filtroEntidad,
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
      tipoGestion === REPORTE_TODOS ||
      tipoGestion === TipoGestionEnum.DIGITAL
    ) {
      filtroEntidad.tipoGestion = TipoGestionEnum.DIGITAL
      const tramitesDigital = await this.reporteRepository.obtenerTotalTramites(
        filtroEntidad,
        transaccion
      )

      const tiempoPromConclusionDigital =
        await this.reporteRepository.obtenerTiempoPromedioConclusion(
          filtroEntidad,
          transaccion
        )

      concluidosDigital = await this.reporteRepository.contarFinalizados(
        filtroEntidad,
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
      tipoGestion === REPORTE_TODOS ||
      tipoGestion === TipoGestionEnum.ASISTIDO
    ) {
      filtroEntidad.tipoGestion = TipoGestionEnum.ASISTIDO
      const tramitesAsistidos =
        await this.reporteRepository.obtenerTotalTramites(
          filtroEntidad,
          transaccion
        )

      const tiempoPromConclusionAsistido =
        await this.reporteRepository.obtenerTiempoPromedioConclusion(
          filtroEntidad,
          transaccion
        )

      concluidosAsistido = await this.reporteRepository.contarFinalizados(
        filtroEntidad,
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

  async obtenerSegundaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const filtroEntidad = await this.obtenerFiltroEntidad(sesionDto, filtro)
    const resultado =
      await this.reporteRepository.obtenerCantidadPorUnidadYTipo(filtroEntidad)

    const grafica = {
      barChart: {
        xAxis: [
          {
            data: resultado.map(
              (r) =>
                `${r.nombreUnidad.substring(0, 30)} ${r.nombreUnidad.length > 30 ? '...' : ''}`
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

    // Totales y promedios de unidades
    const totalUnidades = resultado.filter((r) => r.totalTramites > 0).length
    const total = {
      nombreUnidad: 'TOTAL',
      totalTramites: promedioSuma(resultado, 'totalTramites'),
      tramitesAsistidos: promedioSuma(resultado, 'tramitesAsistidos'),
      tramitesDigitales: promedioSuma(resultado, 'tramitesDigitales'),
      porcentajeTramitesAsistidos: promedioSuma(
        resultado,
        'porcentajeTramitesAsistidos',
        totalUnidades
      ),
      porcentajeTramitesDigitales: promedioSuma(
        resultado,
        'porcentajeTramitesDigitales',
        totalUnidades
      ),
      porcentajeSobreTotalUnidad: promedioSuma(
        resultado,
        'porcentajeSobreTotalUnidad'
      ),
    }

    resultado.push(total)
    const contenido: ContenidoEntidadType[] = resultado.map((item) => ({
      nombreUnidad: item.nombreUnidad,
      totalTramites: item.totalTramites,
      tramitesAsistidos: `${item.tramitesAsistidos} (${item.porcentajeTramitesAsistidos}%)`,
      tramitesDigitales: `${item.tramitesDigitales} (${item.porcentajeTramitesDigitales}%)`,
      sobreTotalUnidad: `${item.porcentajeSobreTotalUnidad}%`,
    }))

    const tabla = {
      contenido,
      columnas: [
        { key: 'nombreUnidad', label: 'Unidad' },
        { key: 'totalTramites', label: 'Total trámites ' },
        { key: 'tramitesAsistidos', label: 'Trámites asistidos' },
        { key: 'tramitesDigitales', label: 'Trámites digitales' },
        { key: 'sobreTotalUnidad', label: '% Sobre total entidad' },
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
    const filtroEntidad = await this.obtenerFiltroEntidad(sesionDto, filtro)
    const { consulta, total } =
      await this.reporteRepository.obtenerEstadisticasPorUnidad(
        filtroEntidad,
        transaccion
      )

    const grafica = {
      barChart: {
        yAxis: [
          { scaleType: 'band', data: consulta.map((r) => r.nombreUnidad) },
        ],
        series: [
          {
            data: consulta.map((r) => r.total),
            label: 'Total de Trámites',
            color: 'guindo',
          },
          {
            data: consulta.map((r) =>
              Math.round(
                ((Number(r.asistidosConcluidos) +
                  Number(r.digitalesConcluidos)) /
                  Number(r.total)) *
                  100
              )
            ),
            label: 'Tasa de Conclusión',
            color: 'lila',
          },
        ],
      },
    }

    const promedio = {
      nombreUnidad: 'TOTAL',
      total: promedioSuma(consulta, 'total'),
      asistidos: promedioSuma(consulta, 'asistidos'),
      digitales: promedioSuma(consulta, 'digitales'),
      asistidosConcluidos: promedioSuma(consulta, 'asistidosConcluidos'),
      digitalesConcluidos: promedioSuma(consulta, 'digitalesConcluidos'),
      tiempoPromConclusion: promedioSuma(consulta, 'tiempoPromConclusion'),
    }
    consulta.push(promedio)

    const contenido = consulta.map((item) => ({
      nombreUnidad: item.nombreUnidad,
      total: Number(item.total),
      porcentaje:
        Math.round((Number(item.total) / total) * 100).toString() + '%',
      asistidos: Number(item.asistidos),
      digitales: Number(item.digitales),
      tiempoPromConclusion: formatearDuracion(
        Number(item.tiempoPromConclusion)
      ),
      tasaConclusion: Math.round(
        ((Number(item.asistidosConcluidos) + Number(item.digitalesConcluidos)) /
          Number(item.total)) *
          100
      ),
    }))

    const tabla = {
      contenido,
      columnas: [
        { key: 'nombreUnidad', label: 'Unidad' },
        { key: 'total', label: 'Total trámites ' },
        { key: 'porcentaje', label: '% Trámites' },
        { key: 'asistidos', label: 'Trámites asistidos' },
        { key: 'digitales', label: 'Trámites digitales' },
        { key: 'tiempoPromConclusion', label: 'Tiempo Prom. Conclusión' },
        { key: 'tasaConclusion', label: 'Tasa de Conclusión' },
      ],
    }

    return { grafica, tabla } as TerceraSeccionType
  }

  async obtenerCuartaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const filtroEntidad = await this.obtenerFiltroEntidad(sesionDto, filtro)
    const resultado = await this.reporteRepository.analisisTiposTramite(
      filtroEntidad,
      10
    )

    const grafica = {
      barChart: {
        xAxis: [
          { data: resultado.map((r) => r.nombreTramite), scaleType: 'band' },
        ],
        yAxis: [
          { scaleType: 'value', label: 'Tiempo Prom. Conclusión (dias)' },
        ],
        series: [
          {
            data: resultado.map((r) => r.tramitesAsistidos),
            label: 'Trámites asistidos',
            color: 'naranja',
            stack: 'stack',
          },
          {
            data: resultado.map((r) => r.tramitesDigitales),
            label: 'Trámites digitales',
            color: 'morado',
            stack: 'stack',
          },
        ],
      },
    }

    const contenido = resultado.map((item) => ({
      nombreTramite: item.nombreTramite,
      totalTramites: item.totalTramites,
      tramitesAsistidos: `${item.porcentajeTramitesAsistidos}%`,
      tramitesDigitales: `${item.porcentajeTramitesDigitales}%`,
      tiempoPromConclusion: formatearDuracion(item.tiempoPromConclusion),
    }))

    const tabla = {
      columnas: [
        { key: 'nombreTramite', label: 'Estado General' },
        { key: 'totalTramites', label: 'Total trámites ' },
        { key: 'tramitesAsistidos', label: 'Trámites asistidos' },
        { key: 'tramitesDigitales', label: 'Trámites digitales' },
        { key: 'tiempoPromConclusion', label: 'Tiempo Prom. Conclusión' },
      ],
      contenido,
    }

    return { grafica, tabla } as CuartaSeccionType
  }

  async obtenerQuintaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const filtroEntidad = await this.obtenerFiltroEntidad(sesionDto, filtro)
    const resultado =
      await this.reporteRepository.tendenciasTemporales(filtroEntidad)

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
      mes: 'TOTAL',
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
        'entidad',
        transaccion
      )

      const entidadesProfundidad = await entidades.filter(
        (entidad) => entidad.cierresDescendientes[0]?.profundidad === 1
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
