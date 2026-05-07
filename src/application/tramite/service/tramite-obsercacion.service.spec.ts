import { EntityManager } from 'typeorm'

import { Test, TestingModule } from '@nestjs/testing'
import { TextService } from '@/common/lib/text.service'
import { TramiteObservacionService } from './tramite-obsercacion.service'
import { TramiteObservacionRepository } from '../repository/tramite-observacion.repository'
import { ObservacionDto, ObservarTramitePasoDto } from '../dto'

describe('TramiteObservacionService', () => {
  let service: TramiteObservacionService
  let observacionTramiteRepository: TramiteObservacionRepository
  const mockEntityManager = {} as unknown as EntityManager

  const mockTramiteObservacionRepository = {
    crearObservacion: jest.fn(),
    listarObservacionesActivasDeTramiteCertificacion: jest.fn(),
    runTransaction: jest.fn().mockImplementation(async (op) => {
      return await op(mockEntityManager)
    }),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteObservacionService,
        {
          provide: TramiteObservacionRepository,
          useValue: mockTramiteObservacionRepository,
        },
      ],
    }).compile()

    service = module.get<TramiteObservacionService>(TramiteObservacionService)
    observacionTramiteRepository = module.get<TramiteObservacionRepository>(
      TramiteObservacionRepository
    )
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('obtenerObservacionesDeUnTramiteCertificacion', () => {
    it('Deberia obtener las observaciones relaciona a un Tramite Certificacion', async () => {
      const idTramiteCertificacion = TextService.generateUuid()

      const expectedResult = [
        {
          id: TextService.generateUuid(),
          observacion: 'Observacion Test',
          tipo: 'Tipo Test',
        },
        {
          id: TextService.generateUuid(),
          observacion: 'Observacion Test 2',
          tipo: 'Tipo Test 2',
        },
      ]
      mockTramiteObservacionRepository.listarObservacionesActivasDeTramiteCertificacion.mockResolvedValue(
        expectedResult
      )
      const result = await service.obtenerObservacionesDeUnTramiteCertificacion(
        idTramiteCertificacion,
        mockEntityManager
      )
      expect(
        observacionTramiteRepository.listarObservacionesActivasDeTramiteCertificacion
      ).toHaveBeenCalledWith(idTramiteCertificacion, mockEntityManager)

      expect(result).toBe(expectedResult)
    })
  })

  describe('crearObservacion', () => {
    it('Deberia retornar la creacion de una observacion', async () => {
      const observacion: ObservacionDto = {
        codigo: '123',
        valor: 'Observacion Test',
      }

      const data: ObservarTramitePasoDto = {
        observacion: [observacion],
        tipo: 'Tipo Test',
      }

      const usuarioAuditoria = 'userAuditTest'
      const expectedResult = { id: TextService.generateUuid(), ...data }
      const idTramitePaso = TextService.generateUuid()

      mockTramiteObservacionRepository.crearObservacion.mockResolvedValue(
        expectedResult
      )
      const result = await service.crearObservacion(
        data,
        idTramitePaso,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(
        observacionTramiteRepository.crearObservacion
      ).toHaveBeenCalledWith(
        { ...data, idTramitePaso: idTramitePaso },
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toBe(expectedResult)
    })
  })
})
