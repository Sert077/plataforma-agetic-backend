import { Test, TestingModule } from '@nestjs/testing'
import { DecisionRepository } from '../repository/decison.repository'
import { DecisionService } from './decision.service'
import { DecisionDto } from '../dto'
import { TextService } from '@/common/lib/text.service'
import { EntityManager } from 'typeorm'
import { TipoEvaluacion } from '../entity/decision.entity'

const resDecision = {
  id: TextService.generateUuid(),
  idTramitePaso: TextService.generateUuid(),
  tipo: TipoEvaluacion.DATOS_SALIDA,
  entrada: {},
  respuesta: {},
}

const resDecisionCrear = {
  id: TextService.generateUuid(),
}

const mockEntityManager = {} as unknown as EntityManager

describe('DecisionService', () => {
  let service: DecisionService
  let decisionRepository: DecisionRepository

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DecisionService,
        {
          provide: DecisionRepository,
          useValue: {
            crear: jest.fn().mockResolvedValue(resDecisionCrear),
            buscarPorId: jest.fn().mockResolvedValue(resDecision),
            obternerPorIdTramitePaso: jest.fn().mockResolvedValue(resDecision),
            actualizar: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile()

    service = module.get<DecisionService>(DecisionService)
    decisionRepository = module.get<DecisionRepository>(DecisionRepository)
  })

  afterEach(() => {
    jest.clearAllMocks()
    jest.resetModules()
  })

  afterAll(() => {
    jest.useRealTimers()
  })

  it('[crear] Debería crear un registro de decisión', async () => {
    const datosDecision: DecisionDto = {
      entrada: {},
      respuesta: {},
      idTramitePaso: TextService.generateUuid(),
      tipo: TipoEvaluacion.DATOS_SALIDA,
    }
    const usuarioAuditoria = TextService.generateUuid()

    const decision = await service.crear(
      datosDecision,
      usuarioAuditoria,
      mockEntityManager
    )
    expect(decision).toBeDefined()
    expect(decision).toHaveProperty('id')
    expect(decisionRepository.crear).toHaveBeenCalledWith(
      datosDecision,
      usuarioAuditoria,
      mockEntityManager
    )
  })

  it('[actualizar] Debería actualizar un registro de decisión', async () => {
    const idDecision = TextService.generateUuid()
    const datosDecision: Partial<DecisionDto> = {
      respuesta: { actualizado: true },
    }
    const usuarioAuditoria = TextService.generateUuid()

    await service.actualizar(
      idDecision,
      datosDecision,
      usuarioAuditoria,
      mockEntityManager
    )
    expect(decisionRepository.actualizar).toHaveBeenCalledWith(
      idDecision,
      datosDecision,
      usuarioAuditoria,
      mockEntityManager
    )
  })

  it('[obtenerPorId] Debería obtener un registro de decisión por id', async () => {
    const idDecision = TextService.generateUuid()

    const decision = await service.obtenerPorId(idDecision, mockEntityManager)
    expect(decision).toBeDefined()
    expect(decision).toHaveProperty('id')
    expect(decision).toHaveProperty('idTramitePaso')
    expect(decision).toHaveProperty('entrada')
    expect(decision).toHaveProperty('respuesta')
    expect(decision).toHaveProperty('tipo')
    expect(decisionRepository.buscarPorId).toHaveBeenCalledWith(
      idDecision,
      mockEntityManager
    )
  })

  it('[obtenerPorIdTramitePaso] Debería obtener un registro de decisión por el idTramitePaso asociado', async () => {
    const idTramitePaso = TextService.generateUuid()

    const decision = await service.obtenerPorIdTramitePaso(
      idTramitePaso,
      mockEntityManager
    )

    expect(decision).toBeDefined()
    expect(decision).toHaveProperty('id')
    expect(decision).toHaveProperty('idTramitePaso')
    expect(decision).toHaveProperty('entrada')
    expect(decision).toHaveProperty('respuesta')
    expect(decision).toHaveProperty('tipo')
    expect(decisionRepository.obternerPorIdTramitePaso).toHaveBeenCalledWith(
      idTramitePaso,
      mockEntityManager
    )
  })
})
