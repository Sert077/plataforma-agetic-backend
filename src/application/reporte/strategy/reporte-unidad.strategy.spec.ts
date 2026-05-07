import { Test, TestingModule } from '@nestjs/testing'
import { ReporteUnidadStrategy } from '../strategy/reporte-unidad.strategy'
import { ReporteRepository } from '../repository/reporte.repository'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { PreconditionFailedException } from '@nestjs/common'
import { REPORTE_TODOS } from '../constant'

describe('ReporteUnidadStrategy', () => {
  let strategy: ReporteUnidadStrategy
  let reporteRepository: any
  let entidadArbolService: any
  let tramiteRepository: any
  let entidadService: any

  beforeEach(async () => {
    reporteRepository = {
      obtenerTotalTramites: jest.fn(),
      obtenerTiempoPromedioConclusion: jest.fn(),
      contarFinalizados: jest.fn(),
      obtenerCantidadPorAgenciaUnidadYTipo: jest.fn(),
      rendimientoOperadorPorUnidadAgencia: jest.fn(),
      detalleTramites: jest.fn(),
      tendenciasTemporales: jest.fn(),
    }
    entidadArbolService = {
      obtenerArbol: jest.fn(),
    }
    tramiteRepository = {
      buscarPorIds: jest.fn(),
    }
    entidadService = {
      obtenerEntidadesPorId: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReporteUnidadStrategy,
        { provide: ReporteRepository, useValue: reporteRepository },
        { provide: EntidadArbolService, useValue: entidadArbolService },
        { provide: TramiteRepository, useValue: tramiteRepository },
        { provide: EntidadService, useValue: entidadService },
      ],
    }).compile()

    strategy = module.get<ReporteUnidadStrategy>(ReporteUnidadStrategy)
  })

  it('debe obtener el filtro unidad correctamente', async () => {
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent2'], unidades: [] }
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    const result = await strategy.obtenerFiltroUnidad(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.entidades).toEqual(['entRoot'])
    expect(result.unidades).toEqual(['ent1'])
    expect(result.agencias).toEqual(['ent2'])
  })

  it('debe lanzar PreconditionFailedException si no hay idEntidad en filtro', async () => {
    const sesionDto = {}
    const reporteDto = { entidades: ['ent2'], unidades: [] }
    await expect(
      strategy.obtenerFiltroUnidad(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(PreconditionFailedException)
  })

  it('debe obtener la primera sección correctamente', async () => {
    reporteRepository.obtenerTotalTramites.mockResolvedValue(10)
    reporteRepository.obtenerTiempoPromedioConclusion.mockResolvedValue(5)
    reporteRepository.contarFinalizados.mockResolvedValue(5)
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'], tipoGestion: REPORTE_TODOS }
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    const result = await strategy.obtenerPrimeraSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.kpi.length).toBeGreaterThan(0)
    expect(result.kpi[0].label).toBe('Total trámites creados')
  })

  it('debe obtener la segunda sección correctamente', async () => {
    reporteRepository.obtenerCantidadPorAgenciaUnidadYTipo.mockResolvedValue([
      {
        nombreAgencia: 'Agencia1',
        totalTramites: 10,
        tramitesAsistidos: 5,
        tramitesDigitales: 5,
        porcentajeTramitesAsistidos: 50,
        porcentajeTramitesDigitales: 50,
        porcentajeSobreTotalAgencia: 100,
      },
    ])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'] }
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    const result = await strategy.obtenerSegundaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.barChart.series.length).toBe(2)
  })

  it('debe obtener la tercera sección correctamente', async () => {
    reporteRepository.rendimientoOperadorPorUnidadAgencia.mockResolvedValue([
      {
        nombreUsuarioPaso: 'Operador1',
        asignados: 10,
        concluidos: 8,
        tiempoPromedio: 86400,
      },
    ])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'] }
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    const result = await strategy.obtenerTerceraSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.barChart.series.length).toBe(2)
  })

  it('debe obtener la cuarta sección correctamente', async () => {
    reporteRepository.detalleTramites.mockResolvedValue([
      {
        codigoTramiteCertificacion: 'T-001',
        nombreSolicitante: 'Juan Perez',
        nombreTramite: 'Tramite X',
        nombreAgencia: 'Agencia Y',
        nombreUsuarioPaso: 'Operador1',
        estadoEditablePaso: 'EN PROCESO',
        estadoGeneral: 'ACTIVO',
        tipoGestion: 'DIGITAL',
        fechaCreacion: '2024-01-01',
        fechaConclusion: '2024-01-10',
        tiempoConclusion: 86400,
      },
    ])
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { entidades: ['ent1'] }
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    const result = await strategy.obtenerCuartaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.tabla.contenido[0].codigoTramite).toBe('T-001')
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
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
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

  it('debe lanzar PreconditionFailedException si entidades no tienen profundidad >= 1', async () => {
    entidadService.obtenerEntidadesPorId.mockResolvedValue([
      { cierresDescendientes: [{ profundidad: 0 }] },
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
