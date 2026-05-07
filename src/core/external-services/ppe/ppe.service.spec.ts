import { Test, TestingModule } from '@nestjs/testing'
import { PPEService, NOTIFICACION_PPE_EVENT } from './ppe.service'
import { HttpService } from '@nestjs/axios'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { ExternalServiceException } from '../../../common/exceptions'
import { of, throwError } from 'rxjs'

describe('PPEService', () => {
  let service: PPEService
  let httpService: jest.Mocked<HttpService>
  let eventEmitter: jest.Mocked<EventEmitter2>

  beforeEach(async () => {
    httpService = {
      post: jest.fn(),
      get: jest.fn(),
    } as any

    eventEmitter = {
      emit: jest.fn(),
    } as any

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PPEService,
        { provide: HttpService, useValue: httpService },
        { provide: EventEmitter2, useValue: eventEmitter },
      ],
    }).compile()

    service = module.get<PPEService>(PPEService)
  })

  describe('realizarPago', () => {
    const datosPago = { monto: 100 } as any
    const encabezados = { authorization: 'Bearer token' }

    it('debe realizar un pago exitosamente', async () => {
      const expectedResult = { id: 'pago1', estado: 'OK' }
      httpService.post.mockReturnValue(of({ data: expectedResult } as any))

      const result = await service.realizarPago(datosPago, encabezados)

      expect(result).toEqual(expectedResult)
      expect(httpService.post).toHaveBeenCalledWith(
        '/transaccion/deuda/',
        datosPago,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer token',
            'Content-Type': 'application/json',
          }),
        })
      )
    })

    it('debe lanzar ExternalServiceException en caso de error', async () => {
      httpService.post.mockReturnValue(
        throwError(() => ({
          response: { status: 500, data: { error: 'fail' } },
        }))
      )

      await expect(
        service.realizarPago(datosPago, encabezados)
      ).rejects.toThrow(ExternalServiceException)
    })
  })

  describe('getEstadoTransaccion', () => {
    const codigoTransaccion = 'TX123'
    const encabezados = {
      authorization: 'Bearer token',
      xCptAuthorization: 'x-cpt',
    }

    it('debe obtener el estado de transacción exitosamente', async () => {
      const expectedResult = { id: codigoTransaccion, estado: 'COMPLETADO' }
      httpService.get.mockReturnValue(of({ data: expectedResult } as any))

      const result = await service.getEstadoTransaccion(
        codigoTransaccion,
        encabezados
      )

      expect(result).toEqual(expectedResult)
      expect(httpService.get).toHaveBeenCalledWith(
        `/consulta/estado/${codigoTransaccion}`,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer token',
            'x-cpt-authorization': 'x-cpt',
            'Content-Type': 'application/json',
          }),
        })
      )
    })

    it('debe lanzar ExternalServiceException si ocurre un error', async () => {
      httpService.get.mockReturnValue(
        throwError(() => ({
          response: { status: 404, data: { error: 'not found' } },
        }))
      )

      await expect(
        service.getEstadoTransaccion(codigoTransaccion, encabezados)
      ).rejects.toThrow(ExternalServiceException)
    })
  })

  describe('notificar', () => {
    it('debe emitir el evento de notificación PPE', () => {
      const notificacion = { id: 'notif1', mensaje: 'ok' } as any

      service.notificar(notificacion)

      expect(eventEmitter.emit).toHaveBeenCalledWith(
        NOTIFICACION_PPE_EVENT,
        notificacion
      )
    })
  })
})
