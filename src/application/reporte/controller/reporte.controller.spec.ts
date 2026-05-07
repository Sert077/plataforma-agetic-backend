import { Test, TestingModule } from '@nestjs/testing'
import { ReporteFactory } from '../strategy/reporte.factory'
import { ReportePlataformaStrategy } from '../strategy/reporte-plataforma.strategy'
import { ReporteEntidadStrategy } from '../strategy/reporte-entidad.strategy'
import { ReporteSupervisorStrategy } from '../strategy/reporte-supervisor.strategy'
import { ReporteUnidadStrategy } from '../strategy/reporte-unidad.strategy'
import { NotFoundException } from '@nestjs/common'
import { RolEnum } from '@/core/authorization/rol.enum'

describe('ReporteFactory', () => {
  let factory: ReporteFactory
  let plataformaStrategy: any
  let entidadStrategy: any
  let supervisorStrategy: any
  let unidadStrategy: any

  beforeEach(async () => {
    plataformaStrategy = {}
    entidadStrategy = {}
    supervisorStrategy = {}
    unidadStrategy = {}

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReporteFactory,
        { provide: ReportePlataformaStrategy, useValue: plataformaStrategy },
        { provide: ReporteEntidadStrategy, useValue: entidadStrategy },
        { provide: ReporteSupervisorStrategy, useValue: supervisorStrategy },
        { provide: ReporteUnidadStrategy, useValue: unidadStrategy },
      ],
    }).compile()

    factory = module.get<ReporteFactory>(ReporteFactory)
  })

  it('debe retornar la estrategia de plataforma para ADMINISTRADOR_PLATAFORMA', () => {
    const result = factory.obtenerEstrategiaReporte(
      RolEnum.ADMINISTRADOR_PLATAFORMA
    )
    expect(result).toBe(plataformaStrategy)
  })

  it('debe retornar la estrategia de entidad para ADMINISTRADOR_ENTIDAD', () => {
    const result = factory.obtenerEstrategiaReporte(
      RolEnum.ADMINISTRADOR_ENTIDAD
    )
    expect(result).toBe(entidadStrategy)
  })

  it('debe retornar la estrategia de unidad para ADMINISTRADOR_UNIDAD', () => {
    const result = factory.obtenerEstrategiaReporte(
      RolEnum.ADMINISTRADOR_UNIDAD
    )
    expect(result).toBe(unidadStrategy)
  })

  it('debe retornar la estrategia de supervisor para SUPERVISOR', () => {
    const result = factory.obtenerEstrategiaReporte(RolEnum.SUPERVISOR)
    expect(result).toBe(supervisorStrategy)
  })

  it('debe lanzar NotFoundException si el rol no tiene estrategia', () => {
    expect(() =>
      factory.obtenerEstrategiaReporte('ROL_INVALIDO' as any)
    ).toThrow(NotFoundException)
  })
})
