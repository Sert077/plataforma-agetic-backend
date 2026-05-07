import { EntityManager } from 'typeorm'
import { TramitePagoRepository } from '../repository/tramite-pago.repository'
import { TramitePagoService } from './tramite-pago.service'
import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { TextService } from '@/common/lib/text.service'
import {
  DetalleQRDto,
  NotificacionDto,
} from '@/core/external-services/ppe/dto/notificacion.dto'
import { ActualizarTramitePagoDto, CrearTramitePagoDto } from '../dto'

describe('TramitePagoService', () => {
  let service: TramitePagoService
  let tramitePagoRepository: TramitePagoRepository
  const mockEntityManager = {} as unknown as EntityManager
  const mockTramitePagoRepository = {
    buscarPorId: jest.fn(),
    crear: jest.fn(),
    actualizar: jest.fn(),
    buscarPorCodigoSeguimiento: jest.fn(),
    buscarPorIdTramitePaso: jest.fn(),
    runTransaction: jest.fn().mockImplementation(async (op) => {
      return await op(mockEntityManager)
    }),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TramitePagoService,
        {
          provide: TramitePagoRepository,
          useValue: mockTramitePagoRepository,
        },
      ],
    }).compile()

    service = module.get<TramitePagoService>(TramitePagoService)
    tramitePagoRepository = module.get<TramitePagoRepository>(
      TramitePagoRepository
    )
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('obtenerPorId', () => {
    it('Deberia obtener un tramite pago por id', async () => {
      const id = TextService.generateUuid()
      const expectedResult = { id: id, nombre: 'Tramite Pago Test' }
      mockTramitePagoRepository.buscarPorId.mockResolvedValue(expectedResult)

      const result = await service.obtenerPorId(id, mockEntityManager)

      expect(result).toEqual(expectedResult)
      expect(tramitePagoRepository.buscarPorId).toHaveBeenCalledWith(
        id,
        mockEntityManager
      )
    })

    it('Deberia lanzar NotFoundException si no se encuentra el tramite pago', async () => {
      const id = TextService.generateUuid()
      mockTramitePagoRepository.buscarPorId.mockResolvedValue(null)
      await expect(service.obtenerPorId(id, mockEntityManager)).rejects.toThrow(
        NotFoundException
      )
    })
  })

  describe('obtenerPorCodigoSeguimiento', () => {
    it('Deberia obtener un tramite pago por codigo de seguimiento', async () => {
      const codigoSeguimiento = 'codigo_seguimiento_test'
      const expectedResult = { id: '123', nombre: 'Tramite Pago Test' }
      mockTramitePagoRepository.buscarPorCodigoSeguimiento.mockResolvedValue(
        expectedResult
      )

      const result = await service.obtenerPorCodigoSeguimiento(
        codigoSeguimiento,
        mockEntityManager
      )

      expect(result).toEqual(expectedResult)
      expect(
        tramitePagoRepository.buscarPorCodigoSeguimiento
      ).toHaveBeenCalledWith(codigoSeguimiento, mockEntityManager)
    })

    it('Deberia lanzar NotFoundException si no se encuentra el tramite pago', async () => {
      const codigoSeguimiento = 'codigo_seguimiento_test'
      mockTramitePagoRepository.buscarPorCodigoSeguimiento.mockResolvedValue(
        null
      )
      await expect(
        service.obtenerPorCodigoSeguimiento(
          codigoSeguimiento,
          mockEntityManager
        )
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('obtenerPorIdTramitePaso', () => {
    it('Deberia obtener un tramite pago por id de tramite paso', async () => {
      const idTramitePaso = TextService.generateUuid()
      const expectedResult = { id: '123', nombre: 'Tramite Pago Test' }
      mockTramitePagoRepository.buscarPorIdTramitePaso.mockResolvedValue(
        expectedResult
      )

      const result = await service.obtenerPorIdTramitePaso(
        idTramitePaso,
        mockEntityManager
      )

      expect(result).toEqual(expectedResult)
      expect(tramitePagoRepository.buscarPorIdTramitePaso).toHaveBeenCalledWith(
        idTramitePaso,
        mockEntityManager
      )
    })

    it('Deberia lanzar NotFoundException si no se encuentra el tramite pago', async () => {
      const idTramitePaso = 'id_tramite_paso_test'
      mockTramitePagoRepository.buscarPorIdTramitePaso.mockResolvedValue(null)
      await expect(
        service.obtenerPorIdTramitePaso(idTramitePaso, mockEntityManager)
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('crear', () => {
    it('Deberia crear un tramite pago', async () => {
      const data: CrearTramitePagoDto = {
        id: TextService.generateUuid(),
        codigoTransaccion: '234',
        url: 'http://example.com',
        estadoPpe: 'Estado_Test',
        idTramitePaso: TextService.generateUuid(),
      }
      const usuarioAuditoria = 'userAuditTest'
      const expectedResult = { idPago: 'tramitePago1', ...data }
      mockTramitePagoRepository.crear.mockResolvedValue(expectedResult)

      const result = await service.crear(
        data,
        usuarioAuditoria,
        mockEntityManager
      )

      expect(tramitePagoRepository.crear).toHaveBeenCalledWith(
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toEqual(expectedResult)
    })
  })

  describe('actualizar', () => {
    it('Deberia actualizar un tramite pago', async () => {
      const id = TextService.generateUuid()
      const notificacion: NotificacionDto = {
        finalizado: true,
        fuente: 'Test',
        estado: 'Test',
        codigoSeguimiento: 'Test',
        fecha: '2023-10-01',
        mensaje: 'Test',
        detalle: {
          codigoRespuesta: '123',
          idQR: '456',
          metodoPago: 'QR Test',
          mensajeRespuesta: 'Test',
        } as DetalleQRDto,
      }
      const data: ActualizarTramitePagoDto = {
        estadoPpe: 'Estado_Test',
        notificacion: notificacion,
      }
      const usuarioAuditoria = 'userAuditTest'
      const expectedResult = { id, ...data }
      const tramiteExistente = { id, estado: 'PENDIENTE' }
      mockTramitePagoRepository.buscarPorId.mockResolvedValue(tramiteExistente)
      mockTramitePagoRepository.actualizar.mockResolvedValue(expectedResult)

      const result = await service.actualizar(
        id,
        data,
        usuarioAuditoria,
        mockEntityManager
      )

      expect(mockTramitePagoRepository.buscarPorId).toHaveBeenCalledWith(
        id,
        mockEntityManager
      )

      expect(tramitePagoRepository.actualizar).toHaveBeenCalledWith(
        id,
        data,
        usuarioAuditoria,
        mockEntityManager
      )
      expect(result).toBeUndefined
    })
  })
})
