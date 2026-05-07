import { Test, TestingModule } from '@nestjs/testing'
import { ReporteEntidadStrategy } from '../strategy/reporte-entidad.strategy'
import { ReporteRepository } from '../repository/reporte.repository'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { TramiteService } from '@/application/tramite/service/tramite.service'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { PreconditionFailedException } from '@nestjs/common'
import { REPORTE_TODOS } from '../constant'

describe('ReporteEntidadStrategy', () => {
  let strategy: ReporteEntidadStrategy
  let reporteRepository: any
  let tramiteRepository: any
  let tramiteService: any
  let entidadService: any

  beforeEach(async () => {
    reporteRepository = {
      obtenerTotalTramites: jest.fn(),
      obtenerTiempoPromedioConclusion: jest.fn(),
      contarFinalizados: jest.fn(),
      obtenerCantidadPorUnidadYTipo: jest.fn(),
      obtenerEstadisticasPorUnidad: jest.fn(),
      analisisTiposTramite: jest.fn(),
      tendenciasTemporales: jest.fn(),
    }
    tramiteRepository = {
      buscarPorIds: jest.fn(),
    }
    tramiteService = {}
    entidadService = {
      obtenerEntidadesPorId: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReporteEntidadStrategy,
        { provide: ReporteRepository, useValue: reporteRepository },
        { provide: TramiteRepository, useValue: tramiteRepository },
        { provide: TramiteService, useValue: tramiteService },
        { provide: EntidadService, useValue: entidadService },
      ],
    }).compile()

    strategy = module.get<ReporteEntidadStrategy>(ReporteEntidadStrategy)
  })

  it('debe obtener el filtro de entidad correctamente', async () => {
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent2'], unidades: [] }
    const result = await strategy.obtenerFiltroEntidad(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.entidades).toEqual(['ent1'])
    expect(result.unidades).toEqual(['ent2'])
  })

  it('debe lanzar PreconditionFailedException si no hay idEntidad en filtro', async () => {
    const sesionDto = {}
    const reporteDto = { entidades: ['ent2'], unidades: [] }
    await expect(
      strategy.obtenerFiltroEntidad(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(PreconditionFailedException)
  })

  it('debe obtener la primera sección correctamente', async () => {
    reporteRepository.obtenerTotalTramites.mockResolvedValue(10)
    reporteRepository.obtenerTiempoPromedioConclusion.mockResolvedValue(5)
    reporteRepository.contarFinalizados.mockResolvedValue(5)
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'], tipoGestion: REPORTE_TODOS }
    const result = await strategy.obtenerPrimeraSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.kpi.length).toBeGreaterThan(0)
    expect(result.kpi[0].label).toBe('Total trámites creados')
  })

  it('debe obtener la segunda sección correctamente', async () => {
    reporteRepository.obtenerCantidadPorUnidadYTipo.mockResolvedValue([
      {
        nombreUnidad: 'Unidad1',
        totalTramites: 10,
        tramitesAsistidos: 5,
        tramitesDigitales: 5,
        porcentajeTramitesAsistidos: 50,
        porcentajeTramitesDigitales: 50,
        porcentajeSobreTotalUnidad: 100,
      },
    ])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'] }
    const result = await strategy.obtenerSegundaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.barChart.series.length).toBe(2)
  })

  it('debe obtener la tercera sección correctamente', async () => {
    reporteRepository.obtenerEstadisticasPorUnidad.mockResolvedValue({
      consulta: [
        {
          nombreUnidad: 'Unidad1',
          total: 10,
          asistidos: 5,
          digitales: 5,
          asistidosConcluidos: 3,
          digitalesConcluidos: 2,
          tiempoPromConclusion: 4,
        },
      ],
      total: 10,
    })
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'] }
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
        tiempoPromConclusion: 5,
        tramitesAsistidos: 5,
        tramitesDigitales: 5,
      },
    ])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'] }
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
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'] }
    const result = await strategy.obtenerQuintaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.lineChart.series.length).toBe(4)
  })

  it('debe validar el reporte correctamente cuando entidades y trámites existen', async () => {
    entidadService.obtenerEntidadesPorId.mockResolvedValue([
      { cierresDescendientes: [{ profundidad: 1 }] },
    ])
    tramiteRepository.buscarPorIds.mockResolvedValue([{}, {}])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'], tramites: ['t1', 't2'] }
    await expect(
      strategy.validarReporte(sesionDto as any, reporteDto as any)
    ).resolves.toBeUndefined()
  })

  it('debe lanzar PreconditionFailedException si entidades no tienen profundidad 1', async () => {
    entidadService.obtenerEntidadesPorId.mockResolvedValue([
      { cierresDescendientes: [{ profundidad: 2 }] },
    ])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'], tramites: ['t1'] }
    await expect(
      strategy.validarReporte(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(PreconditionFailedException)
  })

  it('debe lanzar PreconditionFailedException si no existen todos los trámites', async () => {
    entidadService.obtenerEntidadesPorId.mockResolvedValue([
      { cierresDescendientes: [{ profundidad: 1 }] },
    ])
    tramiteRepository.buscarPorIds.mockResolvedValue([{}])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'], tramites: ['t1', 't2'] }
    await expect(
      strategy.validarReporte(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(PreconditionFailedException)
  })
})
