import { Test, TestingModule } from '@nestjs/testing'
import { ReporteSupervisorStrategy } from '../strategy/reporte-supervisor.strategy'
import { ReporteRepository } from '../repository/reporte.repository'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { TramiteRepository } from '@/application/tramite/repository/tramite.repository'
import { ForbiddenException, PreconditionFailedException } from '@nestjs/common'
import { REPORTE_TODOS } from '../constant'

describe('ReporteSupervisorStrategy', () => {
  let strategy: ReporteSupervisorStrategy
  let reporteRepository: any
  let entidadService: any
  let entidadArbolService: any
  let tramiteRepository: any

  beforeEach(async () => {
    reporteRepository = {
      obtenerTotalTramites: jest.fn(),
      obtenerTiempoPromedioConclusion: jest.fn(),
      contarFinalizados: jest.fn(),
      rendimientoOperadorPorUnidadAgencia: jest.fn(),
      detalleTramites: jest.fn(),
      tendenciasTemporales: jest.fn(),
    }
    entidadService = {
      obtenerEntidad: jest.fn(),
      obtenerEntidadesPorId: jest.fn(),
    }
    entidadArbolService = {
      obtenerArbol: jest.fn(),
      obtenerNodoRaiz: jest.fn(),
      obtenerEntidadPadre: jest.fn(),
    }
    tramiteRepository = {
      buscarPorIds: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReporteSupervisorStrategy,
        { provide: ReporteRepository, useValue: reporteRepository },
        { provide: EntidadService, useValue: entidadService },
        { provide: EntidadArbolService, useValue: entidadArbolService },
        { provide: TramiteRepository, useValue: tramiteRepository },
      ],
    }).compile()

    strategy = module.get<ReporteSupervisorStrategy>(ReporteSupervisorStrategy)
  })

  it('debe obtener el filtro supervisor correctamente', async () => {
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = {}
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    const result = await strategy.obtenerFiltroSupervisor(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.agencias).toEqual(['ent1'])
    expect(result.entidades).toEqual(['entRoot'])
  })

  it('debe lanzar ForbiddenException si no hay idEntidad en filtro supervisor', async () => {
    const sesionDto = {}
    const reporteDto = {}
    await expect(
      strategy.obtenerFiltroSupervisor(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(ForbiddenException)
  })

  it('debe obtener la primera sección correctamente', async () => {
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = { tipoGestion: REPORTE_TODOS }
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    reporteRepository.obtenerTotalTramites.mockResolvedValue(10)
    reporteRepository.obtenerTiempoPromedioConclusion.mockResolvedValue(5)
    reporteRepository.contarFinalizados.mockResolvedValue(5)
    const result = await strategy.obtenerPrimeraSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.kpi.length).toBeGreaterThan(0)
    expect(result.kpi[0].label).toBe('Total trámites creados')
  })

  it('debe obtener la segunda sección correctamente', async () => {
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = {}
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    reporteRepository.rendimientoOperadorPorUnidadAgencia.mockResolvedValue([
      {
        nombreUsuarioPaso: 'Operador1',
        asignados: 10,
        concluidos: 8,
        tiempoPromedio: 86400,
      },
    ])
    const result = await strategy.obtenerSegundaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.barChart.series.length).toBe(2)
  })

  it('debe obtener la cuarta sección correctamente', async () => {
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = {}
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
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
    const result = await strategy.obtenerCuartaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.tabla.contenido[0].codigoTramite).toBe('T-001')
  })

  it('debe obtener la quinta sección correctamente', async () => {
    const sesionDto = { idEntidad: 'ent1' }
    const reporteDto = {}
    const arbolMock = {
      obtenerNodoRaiz: jest.fn().mockReturnValue({
        obtenerIdEntidad: jest.fn().mockReturnValue('entRoot'),
      }),
    }
    entidadArbolService.obtenerArbol.mockResolvedValue(arbolMock)
    reporteRepository.tendenciasTemporales.mockResolvedValue([
      {
        mes: 'Enero',
        totalCreados: 10,
        digitalesCreados: 5,
        asistidosCreados: 5,
        totalConcluidos: 8,
      },
    ])
    const result = await strategy.obtenerQuintaSeccion(
      sesionDto as any,
      reporteDto as any
    )
    expect(result.tabla.columnas.length).toBeGreaterThan(0)
    expect(result.grafica.lineChart.series.length).toBe(4)
  })

  it('debe validar el reporte correctamente cuando entidades y trámites existen', async () => {
    entidadService.obtenerEntidad.mockResolvedValue({
      id: 'ent1',
      cierresDescendientes: [{ profundidad: 1 }],
    })
    entidadArbolService.obtenerEntidadPadre.mockResolvedValue({ id: 'entRoot' })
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
    entidadService.obtenerEntidad.mockResolvedValue({
      id: 'ent1',
      cierresDescendientes: [{ profundidad: 0 }],
    })
    entidadArbolService.obtenerEntidadPadre.mockResolvedValue({ id: 'entRoot' })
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
    entidadService.obtenerEntidad.mockResolvedValue({
      id: 'ent1',
      cierresDescendientes: [{ profundidad: 1 }],
    })
    entidadArbolService.obtenerEntidadPadre.mockResolvedValue({ id: 'entRoot' })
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
