import { Injectable, PreconditionFailedException } from '@nestjs/common'
import {
  PrimeraSeccionType,
  TerceraSeccionType,
  CuartaSeccionType,
  QuintaSeccionType,
  REPORTE_TODOS,
  EstadoGeneralGrafica,
  SegundaSeccionType,
  ContenidoPlataformaType,
  TipoGestionEnum,
  ContenidoPlataforma3SType,
} from '../constant'
import { ReporteStrategy } from '../interface/reporte.interface'
import { ReporteRepository } from '../repository/reporte.repository'
import { BaseService } from '@/common/base'
import { ReporteDto } from '../dto/reporte.dto'
import { SesionDto } from '@/common/dto/sesion.dto'
import { EntityManager } from 'typeorm'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { formatearDuracion, promedioSuma } from '../util/formatear-duracion'

@Injectable()
export class ReportePlataformaStrategy
  extends BaseService
  implements ReporteStrategy
{
  constructor(
    private readonly reporteRepository: ReporteRepository,
    private readonly entidadService: EntidadService,
    private readonly tramiteRepository: TramiteRepository
  ) {
    super()
  }

  async obtenerPrimeraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const filtro = { ...reporteDto }
    // Contadores de trámites totales
    const { tipoGestion } = filtro
    const total = await this.reporteRepository.obtenerTotalTramites(
      reporteDto,
      transaccion
    )

    const tiempoPromConclusion =
      await this.reporteRepository.obtenerTiempoPromedioConclusion(
        filtro,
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
      filtro.tipoGestion = TipoGestionEnum.DIGITAL

      const tramitesDigital = await this.reporteRepository.obtenerTotalTramites(
        filtro,
        transaccion
      )

      const tiempoPromConclusionDigital =
        await this.reporteRepository.obtenerTiempoPromedioConclusion(
          filtro,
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
      filtro.tipoGestion = TipoGestionEnum.ASISTIDO
      const tramitesAsistidos =
        await this.reporteRepository.obtenerTotalTramites(filtro, transaccion)

      const tiempoPromConclusionAsistido =
        await this.reporteRepository.obtenerTiempoPromedioConclusion(
          filtro,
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

  async obtenerSegundaSeccionTransform(reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }

    const result =
      await this.reporteRepository.obtenerCantidadPorEstadoYTipo(filtro)

    const normalizarEstado = (estado: string) =>
      estado === 'ACTIVO' || estado === 'BORRADOR' ? 'PENDIENTE' : estado

    const estadosAcumulados = new Map<string, any>()
    for (const item of result) {
      const estadoNormalizado = normalizarEstado(item.estadoGeneral)

      const prev = estadosAcumulados.get(estadoNormalizado) || {
        estadoGeneral: estadoNormalizado,
        totalTramites: 0,
        tramitesAsistidos: 0,
        tramitesDigitales: 0,
        porcentajeTramitesDigitales: 0,
        porcentajeTramitesAsistidos: 0,
        porcentajeSobreTotalEstado: 0,
      }

      estadosAcumulados.set(estadoNormalizado, {
        ...prev,
        totalTramites: prev.totalTramites + Number(item.totalTramites),
        tramitesAsistidos:
          prev.tramitesAsistidos + Number(item.tramitesAsistidos),
        tramitesDigitales:
          prev.tramitesDigitales + Number(item.tramitesDigitales),
        porcentajeSobreTotalEstado:
          prev.porcentajeSobreTotalEstado +
          Number(item.porcentajeSobreTotalEstado),
      })
    }

    const resultado = EstadoGeneralGrafica.map(
      (estado) =>
        estadosAcumulados.get(estado) || {
          estadoGeneral: estado,
          totalTramites: 0,
          tramitesAsistidos: 0,
          tramitesDigitales: 0,
          porcentajeTramitesDigitales: 0,
          porcentajeTramitesAsistidos: 0,
          porcentajeSobreTotalEstado: 0,
        }
    )

    for (const e of estadosAcumulados.values()) {
      e.porcentajeTramitesDigitales =
        e.totalTramites > 0
          ? ((e.tramitesDigitales / e.totalTramites) * 100).toFixed(2)
          : 0
      e.porcentajeTramitesAsistidos =
        e.totalTramites > 0
          ? ((e.tramitesAsistidos / e.totalTramites) * 100).toFixed(2)
          : 0
    }

    // Totales y promedios de estados
    const totalEstados = resultado.filter((r) => r.totalTramites > 0).length
    const total = {
      estadoGeneral: 'TOTAL',
      totalTramites: promedioSuma(resultado, 'totalTramites'),
      tramitesAsistidos: promedioSuma(resultado, 'tramitesAsistidos'),
      tramitesDigitales: promedioSuma(resultado, 'tramitesDigitales'),
      porcentajeTramitesAsistidos: promedioSuma(
        resultado,
        'porcentajeTramitesAsistidos',
        totalEstados
      ),
      porcentajeTramitesDigitales: promedioSuma(
        resultado,
        'porcentajeTramitesDigitales',
        totalEstados
      ),
      porcentajeSobreTotalEstado: promedioSuma(
        resultado,
        'porcentajeSobreTotalEstado'
      ),
    }

    return { consulta: resultado, total: total }
  }

  async obtenerSegundaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const { consulta, total } =
      await this.obtenerSegundaSeccionTransform(reporteDto)

    const grafica = {
      barChart: {
        xAxis: [
          {
            data: consulta.map((r) => r.estadoGeneral),
            scaleType: 'band',
          },
        ],
        series: [
          {
            data: consulta.map((r) => r.tramitesAsistidos),
            label: 'Asistidos',
            stack: 'stack',
            color: 'naranja',
          },
          {
            data: consulta.map((r) => r.tramitesDigitales),
            label: 'Digitales',
            stack: 'stack',
            color: 'morado',
          },
        ],
      },
    }

    consulta.push(total)
    const contenido: ContenidoPlataformaType[] = consulta.map((item) => ({
      estadoGeneral: item.estadoGeneral,
      totalTramites: item.totalTramites,
      tramitesAsistidos: `${item.tramitesAsistidos} (${item.porcentajeTramitesAsistidos}%)`,
      tramitesDigitales: `${item.tramitesDigitales} (${item.porcentajeTramitesDigitales}%)`,
      sobreTotalEstado: `${item.porcentajeSobreTotalEstado}%`,
    }))

    const tabla = {
      columnas: [
        { key: 'estadoGeneral', label: 'Estado General' },
        { key: 'totalTramites', label: 'Total trámites ' },
        { key: 'tramitesAsistidos', label: 'Trámites asistidos' },
        { key: 'tramitesDigitales', label: 'Trámites digitales' },
        { key: 'sobreTotalEstado', label: '% Sobre total estado' },
      ],
      contenido,
    }

    return { grafica, tabla } as SegundaSeccionType
  }

  async obtenerTerceraSeccion(
    sesionDto: SesionDto,
    reporteDto: ReporteDto,
    transaccion?: EntityManager
  ) {
    const filtro = { ...reporteDto }
    const { datos, total } =
      await this.reporteRepository.obtenerEstadisticasPorEntidad(
        filtro,
        transaccion
      )

    const grafica = {
      barChart: {
        yAxis: [
          {
            scaleType: 'band',
            data: datos.map(
              (r) =>
                `${r.nombreEntidad.substring(0, 50)} ${r.nombreEntidad.length > 50 ? '...' : ''}`
            ),
          },
        ],
        series: [
          {
            data: datos.map((r) => r.digitales),
            label: 'Digitales',
            stack: undefined,
            color: 'guindo',
          },
          {
            data: datos.map((r) => r.asistidos),
            label: 'Asistidos',
            stack: undefined,
            color: 'lila',
          },
        ],
      },
    }

    const promedio = {
      nombreEntidad: 'TOTAL',
      total: promedioSuma(datos, 'total'),
      asistidos: promedioSuma(datos, 'asistidos'),
      digitales: promedioSuma(datos, 'digitales'),
      asistidosConcluidos: promedioSuma(datos, 'asistidosConcluidos'),
      digitalesConcluidos: promedioSuma(datos, 'digitalesConcluidos'),
      tiempoPromConclusion: promedioSuma(datos, 'tiempoPromConclusion'),
      tiempoPromConclusionDigital: promedioSuma(
        datos,
        'tiempoPromConclusionDigital'
      ),
      tiempoPromConclusionAsistido: promedioSuma(
        datos,
        'tiempoPromConclusionAsistido'
      ),
    }
    datos.push(promedio)

    const contenido: ContenidoPlataforma3SType[] = datos.map((item) => ({
      nombreEntidad: `${item.nombreEntidad}`,
      total: Number(item.total),
      porcentaje:
        total && !isNaN(Number(item.total))
          ? Math.round((Number(item.total) / total) * 100) + '%'
          : '0%',
      asistidos: Number(item.asistidos),
      digitales: Number(item.digitales),
      tiempoPromConclusion: formatearDuracion(
        Number(item.tiempoPromConclusion)
      ),
      tiempoPromConclusionDigital: formatearDuracion(
        Number(item.tiempoPromConclusionDigital)
      ),
      tiempoPromConclusionAsistido: formatearDuracion(
        Number(item.tiempoPromConclusionAsistido)
      ),
      tasaConclusion:
        Math.round(
          ((Number(item.asistidosConcluidos) +
            Number(item.digitalesConcluidos)) /
            Number(item.total)) *
            100
        ).toString() + '%',
    }))

    const tabla = {
      contenido,
      columnas: [
        { key: 'nombreEntidad', label: 'Entidad' },
        { key: 'total', label: 'Total trámites ' },
        { key: 'porcentaje', label: '% Trámites' },
        { key: 'asistidos', label: 'Trámites asistidos' },
        { key: 'digitales', label: 'Trámites digitales' },
        { key: 'tiempoPromConclusion', label: 'Tiempo Prom. Conclusión' },
        {
          key: 'tiempoPromConclusionDigital',
          label: 'Tiempo Prom. Conclusión (Digital)',
        },
        {
          key: 'tiempoPromConclusionAsistido',
          label: 'Tiempo Prom. Conclusión (Asistido)',
        },
        { key: 'tasaConclusion', label: 'Tasa de Conclusión' },
      ],
    }

    return { grafica, tabla } as TerceraSeccionType
  }

  async obtenerCuartaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const resultado = await this.reporteRepository.analisisTiposTramite(
      filtro,
      10
    )

    const grafica = {
      barChart: {
        xAxis: [
          {
            data: resultado.map(
              (r) =>
                `${r.nombreTramite.substring(0, 30)} ${r.nombreTramite.length > 30 ? '...' : ''}`
            ),
            scaleType: 'band',
          },
        ],
        yAxis: [
          { scaleType: 'value', label: 'Tiempo Prom. Conclusión (días)' },
        ],
        series: [
          {
            data: resultado.map((r) =>
              r.tiempoPromConclusionAsistido !== null
                ? +(+r.tiempoPromConclusionAsistido / 86400).toFixed(2)
                : 0
            ),
            label: 'Trámites asistidos',
            color: 'naranja',
            stack: 'stack',
            valueFormatter: ' días',
          },
          {
            data: resultado.map((r) =>
              r.tiempoPromConclusionDigital !== null
                ? +(+r.tiempoPromConclusionDigital / 86400).toFixed(2)
                : 0
            ),
            label: 'Trámites digitales',
            color: 'morado',
            stack: 'stack',
            valueFormatter: ' días',
          },
        ],
      },
    }

    const contenido = resultado.map((item) => ({
      nombreTramite: item.nombreTramite,
      totalTramites: item.totalTramites,
      tramitesAsistidos: `${item.porcentajeTramitesAsistidos}%`,
      tramitesDigitales: `${item.porcentajeTramitesDigitales}%`,
      tramitesConcluidos: item.tramitesConcluidos,
    }))

    const tabla = {
      columnas: [
        { key: 'nombreTramite', label: 'Estado General' },
        { key: 'totalTramites', label: 'Total trámites ' },
        { key: 'tramitesAsistidos', label: 'Trámites asistidos' },
        { key: 'tramitesDigitales', label: 'Trámites digitales' },
        { key: 'tramitesConcluidos', label: 'Trámites concluidos' },
      ],
      contenido,
    }

    return { grafica, tabla } as CuartaSeccionType
  }

  async obtenerQuintaSeccion(sesionDto: SesionDto, reporteDto: ReporteDto) {
    const filtro = { ...reporteDto }
    const resultado = await this.reporteRepository.tendenciasTemporales(filtro)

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
    // Validar entidades que existan y de profundidad = 0
    if (!reporteDto.entidades.includes(REPORTE_TODOS)) {
      const entidades = await this.entidadService.obtenerEntidadesPorId(
        reporteDto.entidades,
        undefined,
        undefined,
        transaccion
      )

      const entidadesProfundidad = await entidades.filter(
        (entidad) => entidad.cierresDescendientes[0]?.profundidad === 0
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
