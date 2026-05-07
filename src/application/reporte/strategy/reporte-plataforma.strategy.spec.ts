import { Test, TestingModule } from '@nestjs/testing'
import { ReportePlataformaStrategy } from '../strategy/reporte-plataforma.strategy'
import { ReporteRepository } from '../repository/reporte.repository'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { PreconditionFailedException } from '@nestjs/common'
import { REPORTE_TODOS } from '../constant'

describe('ReportePlataformaStrategy', () => {
  let strategy: ReportePlataformaStrategy
  let reporteRepository: any
  let entidadService: any
  let tramiteRepository: any

  beforeEach(async () => {
    reporteRepository = {
      obtenerTotalTramites: jest.fn(),
      obtenerTiempoPromedioConclusion: jest.fn(),
      contarFinalizados: jest.fn(),
      obtenerCantidadPorEstadoYTipo: jest.fn(),
      obtenerEstadisticasPorEntidad: jest.fn(),
      analisisTiposTramite: jest.fn(),
      tendenciasTemporales: jest.fn(),
    }
    entidadService = {
      obtenerEntidadesPorId: jest.fn(),
    }
    tramiteRepository = {
      buscarPorIds: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportePlataformaStrategy,
        { provide: ReporteRepository, useValue: reporteRepository },
        { provide: EntidadService, useValue: entidadService },
        { provide: TramiteRepository, useValue: tramiteRepository },
      ],
    }).compile()

    strategy = module.get<ReportePlataformaStrategy>(ReportePlataformaStrategy)
  })

  it('debe obtener la primera sección correctamente', async () => {
    reporteRepository.obtenerTotalTramites.mockResolvedValue(10)
    reporteRepository.obtenerTiempoPromedioConclusion.mockResolvedValue(5)
    reporteRepository.contarFinalizados.mockResolvedValue(5)
    const sesionDto = {}
    const reporteDto = { tipoGestion: REPORTE_TODOS }
    const result = await strategy.obtenerPrimeraSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.kpi.length).toBeGreaterThan(0)
    expect(result.kpi[0].label).toBe('Total trámites creados')
  })

  it('debe obtener la segunda sección correctamente', async () => {
    reporteRepository.obtenerCantidadPorEstadoYTipo.mockResolvedValue([
      {
        estadoGeneral: 'ACTIVO',
        totalTramites: 10,
        tramitesAsistidos: 5,
        tramitesDigitales: 5,
        porcentajeTramitesDigitales: 50,
        porcentajeTramitesAsistidos: 50,
        porcentajeSobreTotalEstado: 100,
      },
    ])
    const sesionDto = {}
    const reporteDto = {}
    const result = await strategy.obtenerSegundaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.barChart.series.length).toBe(2)
  })

  it('debe obtener la tercera sección correctamente', async () => {
    reporteRepository.obtenerEstadisticasPorEntidad.mockResolvedValue({
      datos: [
        {
          nombreEntidad: 'Entidad1',
          total: 10,
          asistidos: 5,
          digitales: 5,
          asistidosConcluidos: 3,
          digitalesConcluidos: 2,
          tiempoPromConclusion: 4,
          tiempoPromConclusionDigital: 2,
          tiempoPromConclusionAsistido: 2,
        },
      ],
      total: 10,
    })
    const sesionDto = {}
    const reporteDto = {}
    const result = await strategy.obtenerTerceraSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.barChart.series.length).toBe(2)
  })

  it('debe obtener la cuarta sección correctamente', async () => {
    reporteRepository.analisisTiposTramite.mockResolvedValue([
      {
        nombreTramite: 'Tramite1',
        totalTramites: 10,
        porcentajeTramitesAsistidos: 50,
        porcentajeTramitesDigitales: 50,
        tramitesConcluidos: 8,
        tiempoPromConclusionAsistido: 86400,
        tiempoPromConclusionDigital: 86400,
      },
    ])
    const sesionDto = {}
    const reporteDto = {}
    const result = await strategy.obtenerCuartaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.barChart.series.length).toBe(2)
  })

  it('debe obtener la quinta sección correctamente', async () => {
    reporteRepository.tendenciasTemporales.mockResolvedValue([
      {
        mes: 'Enero',
        totalCreados: 10,
        digitalesCreados: 5,
        asistidosCreados: 5,
        totalConcluidos: 8,
      },
    ])
    const sesionDto = {}
    const reporteDto = {}
    const result = await strategy.obtenerQuintaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.lineChart.series.length).toBe(4)
  })

  it('debe validar el reporte correctamente cuando entidades y trámites existen', async () => {
    entidadService.obtenerEntidadesPorId.mockResolvedValue([
      { cierresDescendientes: [{ profundidad: 0 }] },
    ])
    tramiteRepository.buscarPorIds.mockResolvedValue([{}, {}])
    const sesionDto = {}
    const reporteDto = { entidades: ['ent1'], tramites: ['t1', 't2'] }
    await expect(
      strategy.validarReporte(sesionDto as any, reporteDto as any)
    ).resolves.toBeUndefined()
  })

  it('debe lanzar PreconditionFailedException si entidades no tienen profundidad 0', async () => {
    entidadService.obtenerEntidadesPorId.mockResolvedValue([
      { cierresDescendientes: [{ profundidad: 1 }] },
    ])
    const sesionDto = {}
    const reporteDto = { entidades: ['ent1'], tramites: ['t1'] }
    await expect(
      strategy.validarReporte(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(PreconditionFailedException)
  })

  it('debe lanzar PreconditionFailedException si no existen todos los trámites', async () => {
    entidadService.obtenerEntidadesPorId.mockResolvedValue([
      { cierresDescendientes: [{ profundidad: 0 }] },
    ])
    tramiteRepository.buscarPorIds.mockResolvedValue([{}])
    const sesionDto = {}
    const reporteDto = { entidades: ['ent1'], tramites: ['t1', 't2'] }
    await expect(
      strategy.validarReporte(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(PreconditionFailedException)
  })
})
