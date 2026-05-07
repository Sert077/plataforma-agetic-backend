import { Test, TestingModule } from '@nestjs/testing'
import { ReporteFactory } from '../strategy/reporte.factory'
import { ReporteRepository } from '../repository/reporte.repository'
import { BadRequestException } from '@nestjs/common'
import { ReporteService } from './reporte.service'

describe('ReporteService', () => {
  let service: ReporteService
  let reporteFactory: any
  let reporteRepository: any
  let reporteStrategy: any

  beforeEach(async () => {
    reporteStrategy = {
      validarReporte: jest.fn(),
      obtenerPrimeraSeccion: jest.fn(),
      obtenerSegundaSeccion: jest.fn(),
      obtenerTerceraSeccion: jest.fn(),
      obtenerCuartaSeccion: jest.fn(),
      obtenerQuintaSeccion: jest.fn(),
    }
    reporteFactory = {
      obtenerEstrategiaReporte: jest.fn().mockReturnValue(reporteStrategy),
    }
    reporteRepository = {
      obtenerFechaRefresco: jest.fn(),
      refrescarVista: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReporteService,
        { provide: ReporteFactory, useValue: reporteFactory },
        { provide: ReporteRepository, useValue: reporteRepository },
      ],
    }).compile()

    service = module.get<ReporteService>(ReporteService)
  })

  it('debe obtener el reporte correctamente', async () => {
    reporteStrategy.validarReporte.mockResolvedValue(true)
    reporteStrategy.obtenerPrimeraSeccion.mockResolvedValue('primera')
    reporteStrategy.obtenerSegundaSeccion.mockResolvedValue('segunda')
    reporteStrategy.obtenerTerceraSeccion.mockResolvedValue('tercera')
    reporteStrategy.obtenerCuartaSeccion.mockResolvedValue('cuarta')
    reporteStrategy.obtenerQuintaSeccion.mockResolvedValue('quinta')
    const sesionDto = { nombreRol: 'ROL' }
    const reporteDto = { fechaDesde: '2024-01-01', fechaHasta: '2024-12-31' }
    const result = await service.obtenerReporte(
      sesionDto as any,
      reporteDto as any
    )
    expect(result).toEqual({
      primeraSeccion: 'primera',
      segundaSeccion: 'segunda',
      terceraSeccion: 'tercera',
      cuartaSeccion: 'cuarta',
      quintaSeccion: 'quinta',
    })
    expect(reporteFactory.obtenerEstrategiaReporte).toHaveBeenCalledWith('ROL')
    expect(reporteStrategy.validarReporte).toHaveBeenCalled()
  })

  it('debe lanzar BadRequestException si fechaDesde es mayor que fechaHasta', async () => {
    const sesionDto = { nombreRol: 'ROL' }
    const reporteDto = { fechaDesde: '2024-12-31', fechaHasta: '2024-01-01' }
    await expect(
      service.obtenerReporte(sesionDto as any, reporteDto as any)
    ).rejects.toThrow(BadRequestException)
  })

  it('debe obtener la fecha de refresco correctamente', async () => {
    reporteRepository.obtenerFechaRefresco.mockResolvedValue({
      fechaRefresco: '2024-01-01',
    })
    const result = await service.obtenerFechaRefresco()
    expect(result).toEqual({ fechaRefresco: '2024-01-01' })
  })

  it('debe retornar null si no hay fecha de refresco', async () => {
    reporteRepository.obtenerFechaRefresco.mockResolvedValue(null)
    const result = await service.obtenerFechaRefresco()
    expect(result).toEqual({ fechaRefresco: null })
  })

  it('debe llamar a refrescarVista en refreshView', async () => {
    await service.refreshView()
    expect(reporteRepository.refrescarVista).toHaveBeenCalled()
  })

  it('debe generar el reporte CSV para la segunda sección', async () => {
    reporteStrategy.obtenerSegundaSeccion.mockResolvedValue({
      tabla: {
        columnas: [{ key: 'col1', label: 'Columna 1' }],
        contenido: [{ col1: 'valor1' }],
      },
    })
    reporteFactory.obtenerEstrategiaReporte.mockReturnValue(reporteStrategy)
    const sesionDto = { nombreRol: 'ROL' }
    const reporteDto = {}
    const csv = await service.reporteCsv(
      sesionDto as any,
      reporteDto as any,
      'segunda'
    )
    expect(csv).toContain('Columna 1')
    expect(csv).toContain('valor1')
  })

  it('debe lanzar BadRequestException si el tipo de reporte es inválido', async () => {
    const sesionDto = { nombreRol: 'ROL' }
    const reporteDto = {}
    await expect(
      service.reporteCsv(sesionDto as any, reporteDto as any, 'otro')
    ).rejects.toThrow(BadRequestException)
  })
})
