import { EntityManager } from 'typeorm'
import { TramiteNotificacionRepository } from '../repository/tramite-notificacion.repository'
import { TramiteNotificacionService } from './tramite-notificacion.service'
import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { TextService } from '@/common/lib/text.service'
import { TramiteNotificacionDto } from '../dto'
import { TramiteNotificacion } from '../entity/tramite-notificacion.entity'

describe('TramiteNotificacionService', () => {
  let service: TramiteNotificacionService
  let tramiteNotificacionRepository: TramiteNotificacionRepository
  const mockEntityManager = {} as unknown as EntityManager

  const mockTramiteNotificacionRepository = {
    buscarPorId: jest.fn(),
    crear: jest.fn(),
    actualizar: jest.fn(),
    obtenerPorPaso: jest.fn(),
    runTransaction: jest.fn().mockImplementation(async (op) => {
      return await op(mockEntityManager)
    }),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramiteNotificacionService,
        {
          provide: TramiteNotificacionRepository,
          useValue: mockTramiteNotificacionRepository,
        },
      ],
    }).compile()

    service = module.get<TramiteNotificacionService>(TramiteNotificacionService)
    tramiteNotificacionRepository = module.get<TramiteNotificacionRepository>(
      TramiteNotificacionRepository
    )
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('obtenerPorId', () => {
    it('Deberia obtener una notificacion por id', async () => {
      const id = TextService.generateUuid()
      const expectedResult = { id, nombre: 'Notificacion Test' }
      mockTramiteNotificacionRepository.buscarPorId.mockResolvedValue(
        expectedResult
      )
      const result = await service.obtenerPorId(id, mockEntityManager)
      expect(result).toEqual(expectedResult)
      expect(tramiteNotificacionRepository.buscarPorId).toHaveBeenCalledWith(
        id,
        mockEntityManager
      )
    })

    it('Deberia lanzar NotFoundException si no se encuentra la notificacion', async () => {
      const id = TextService.generateUuid()
      mockTramiteNotificacionRepository.buscarPorId.mockResolvedValue(null)
      await expect(service.obtenerPorId(id, mockEntityManager)).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe('crear', () => {
    it('Deberia crear una notificacion', async () => {
      const data: TramiteNotificacionDto = {
        notificacion: { mensaje: 'Notificacion Test' },
        urlRedireccion: 'http://example.com',
        tiempoEspera: 1,
        idTramitePaso: TextService.generateUuid(),
      }

      const usuarioAuditoria = 'userAuditTest'
      const expectedResult = { id: TextService.generateUuid(), ...data }
      mockTramiteNotificacionRepository.crear.mockResolvedValue(expectedResult)
      const result = await service.crear(
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(tramiteNotificacionRepository.crear).toHaveBeenCalledWith(
        data,
        usuarioAuditoria,
        mockEntityManager
      )

      expect(result).toEqual(expectedResult)
    })
  })

  describe('actualizar', () => {
    it('Deberia actualizar una notificacion', async () => {
      const id = TextService.generateUuid()
      const data: Partial<TramiteNotificacionDto> = {
        notificacion: { mensaje: 'Notificacion Actualizada' },
      }
      const usuarioAuditoria = 'userAuditTest'
      const expectedResult = { id, ...data }
      mockTramiteNotificacionRepository.actualizar.mockResolvedValue(
        expectedResult
      )
      const result = await service.actualizar(
        id,
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(tramiteNotificacionRepository.actualizar).toHaveBeenCalledWith(
        id,
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toEqual(expectedResult)
    })
  })

  describe('obtenerPorPaso', () => {
    it('debería obtener una notificación por idTramitePaso', async () => {
      const notificacion = new TramiteNotificacion({
        id: 'n0001',
      })
      mockTramiteNotificacionRepository.obtenerPorPaso.mockResolvedValue(
        notificacion
      )
      const result = await service.obtenerPorPaso('tp0001')
      expect(result).toEqual(notificacion)
    })

    it('debería lanzar NotFoundException si no se encuentra la notificación', async () => {
      mockTramiteNotificacionRepository.obtenerPorPaso.mockResolvedValue(null)
      await expect(service.obtenerPorPaso('tp0003')).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe('validarEstructura', () => {
    it('debería retornar true si la estructura de dos objetos son iguales', () => {
      const bodyConfigurado = {
        pagado: true,
      }
      const bodyRecibido = {
        pagado: true,
      }
      const result = service.validarEstructura(bodyConfigurado, bodyRecibido)
      expect(result).toBeTruthy()
    })

    it('debería retornar false si la estructura de dos objetos son distintos', () => {
      const bodyConfigurado = {
        estado: 'PAGADO',
      }
      const bodyRecibido = {
        pagado: true,
      }
      const result = service.validarEstructura(bodyConfigurado, bodyRecibido)
      expect(result).toBeFalsy()
    })
  })
})
