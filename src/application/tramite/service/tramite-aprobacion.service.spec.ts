import { EntityManager } from 'typeorm'
import { TramiteAprobacionRepository } from '../repository/tramite-aprobacion.repository'
import { TramiteAprobacionService } from './tramite-aprobacion.service'
import { Test, TestingModule } from '@nestjs/testing'
import { TextService } from '@/common/lib/text.service'
import { NotFoundException } from '@nestjs/common'
import {
  ActualizarTramiteAprobacionDto,
  CrearTramiteAprobacionDto,
} from '../dto'

describe('TramiteAprobacionService', () => {
  let service: TramiteAprobacionService
  let tramiteAprobacionRepository: TramiteAprobacionRepository
  const mockEntityManager = {} as unknown as EntityManager

  const mockTramiteAprobacionRepository = {
    buscarPorUuidDocumento: jest.fn(),
    crear: jest.fn(),
    actualizar: jest.fn(),
    runTransaction: jest.fn().mockImplementation(async (op) => {
      return await op(mockEntityManager)
    }),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteAprobacionService,
        {
          provide: TramiteAprobacionRepository,
          useValue: mockTramiteAprobacionRepository,
        },
      ],
    }).compile()

    service = module.get<TramiteAprobacionService>(TramiteAprobacionService)
    tramiteAprobacionRepository = module.get<TramiteAprobacionRepository>(
      TramiteAprobacionRepository
    )
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('buscarPorUuidDocumento', () => {
    it('Deberia obtener un tramite aprobacion', async () => {
      const uuidDocumento = TextService.generateUuid()
      const expectedResult = {
        id: uuidDocumento,
        nombre: 'Tramite Aprobacion',
      }
      mockTramiteAprobacionRepository.buscarPorUuidDocumento.mockResolvedValue(
        expectedResult
      )
      const result = await service.buscarPorUuidDocumento(
        uuidDocumento,
        mockEntityManager
      )
      expect(result).toEqual(expectedResult)
      expect(
        tramiteAprobacionRepository.buscarPorUuidDocumento
      ).toHaveBeenCalledWith(uuidDocumento, mockEntityManager)
    })

    it('Deberia lanzar NotFoundException si no existe tramite aprobacion', async () => {
      const uuidDocumento = TextService.generateUuid()
      mockTramiteAprobacionRepository.buscarPorUuidDocumento.mockResolvedValue(
        null
      )
      await expect(
        service.buscarPorUuidDocumento(uuidDocumento, mockEntityManager)
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('crear', () => {
    it('Deberia retornar la creación de un tramite aprobacion', async () => {
      const data: CrearTramiteAprobacionDto = {
        uuidDocumento: '123',
        idTramiteArchivo: '456',
      }
      const usuarioAuditoria = 'userAuditTest'
      const expectedResult = { id: 'tramiteAprobacion1', ...data }
      mockTramiteAprobacionRepository.crear.mockResolvedValue(expectedResult)

      const result = await service.crear(
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(tramiteAprobacionRepository.crear).toHaveBeenCalledWith(
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toEqual(expectedResult)
    })
  })

  describe('actualizar', () => {
    it('Deberia retornar la actualizacion de un tramite aprobacion', async () => {
      const data: ActualizarTramiteAprobacionDto = {
        transaccionId: '123',
        codigoOperacion: '456',
        observacion: 'Observacion Test',
        estado: 'APROBADO',
      }

      const usuarioAuditoria = 'userAuditTest'
      const id = 'tramiteAprobacionId'

      const expectedResult = { id, ...data }
      mockTramiteAprobacionRepository.actualizar.mockResolvedValue(
        expectedResult
      )

      const result = await service.actualizar(
        id,
        data,
        usuarioAuditoria,
        mockEntityManager
      )

      expect(tramiteAprobacionRepository.actualizar).toHaveBeenCalledWith(
        id,
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toBeUndefined()
    })
  })
})
