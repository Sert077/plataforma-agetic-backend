import { Test, TestingModule } from '@nestjs/testing'
import {
  AprobacionCDService,
  NOTIFICACION_APROBACIONES_EVENT,
} from './aprobacionCD.service'
import { HttpModule, HttpService } from '@nestjs/axios'
import { EventEmitter2 } from '@nestjs/event-emitter'
import {
  AxiosResponse,
  InternalAxiosRequestConfig,
  RawAxiosResponseHeaders,
} from 'axios'
import { of, throwError } from 'rxjs'
import { ExternalServiceException } from '@/common/exceptions'
import { IAprobacionVerificar, ISolicitudMultiple } from './types'
import { TextService } from '@/common/lib/text.service'
import dayjs from 'dayjs'

const dataDefaultAxios = {
  headers: {} as RawAxiosResponseHeaders,
  status: 200,
  statusText: '',
  config: {} as InternalAxiosRequestConfig,
}

const mockResponseEstado: AxiosResponse<any> = {
  data: { estado: 'OK' },
  ...dataDefaultAxios,
}

describe('AprobacionCDService', () => {
  let service: AprobacionCDService
  let httpService: HttpService
  let eventEmitter: EventEmitter2

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AprobacionCDService,
        {
          provide: EventEmitter2,
          useValue: { emit: jest.fn() },
        },
      ],
      imports: [HttpModule],
    }).compile()

    service = module.get<AprobacionCDService>(AprobacionCDService)
    httpService = module.get<HttpService>(HttpService)
    eventEmitter = module.get<EventEmitter2>(EventEmitter2)
  })

  describe('verificarEstado', () => {
    it('Debería devolver los datos correctamente', async () => {
      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() => of<any>(mockResponseEstado))

      const result = await service.verificarEstado()

      expect(httpService.get).toHaveBeenCalledWith('/estado')
      expect(result).toBeDefined()
      expect(result).toEqual({ estado: 'OK' })
    })

    it('Debería lanzar excepción si la API no responde', async () => {
      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() =>
          throwError(() => new Error('API no disponible'))
        )

      await expect(service.verificarEstado()).rejects.toThrow(
        ExternalServiceException
      )
    })

    it('Debería lanzar excepción si respuesta es vacía', async () => {
      const mockResponse: AxiosResponse<any> = {
        data: null,
        ...dataDefaultAxios,
      }

      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() => of<any>(mockResponse))

      await expect(service.verificarEstado()).rejects.toThrow(
        'Error al recuperar datos del servicio'
      )
    })
  })

  describe('solicitarMultiple', () => {
    it('Debería solicitar la aprobación múltiple', async () => {
      const datos: ISolicitudMultiple = {
        idTramite: TextService.generateUuid(),
        accessToken: 'access-token',
        documentos: [
          {
            tipoDocumento: 'pdf',
            hashDocumento: 'hash',
            descripcion: 'descripcion',
            documento: 'JVBERi0xLjQKMSAwIG9iago8PAovVGl0bGUg...',
            uuidDocumento: TextService.generateUuid(),
          },
        ],
      }

      const mockResponse: AxiosResponse<any> = {
        data: {
          datos: { link: 'http://redireccionAprobaciones' },
        },
        ...dataDefaultAxios,
      }

      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() => of<any>(mockResponseEstado))

      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() => of<any>(mockResponse))

      const result = await service.solicitarMultiple(datos)

      expect(result).toBeDefined()
      expect(httpService.post).toHaveBeenCalledWith(
        '/solicitudes/multiples',
        datos
      )
      expect(result).toEqual(mockResponse.data.datos)
    })

    it('Debería lanzar excepción si el servicio responde con error', async () => {
      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() =>
          throwError(() => new Error('Servicio no disponible'))
        )

      await expect(
        service.solicitarMultiple({} as ISolicitudMultiple)
      ).rejects.toThrow(ExternalServiceException)
    })

    it('Debería lanzar excepción si el servicio no devuelve datos', async () => {
      const mockResponse: AxiosResponse<any> = {
        data: { datos: null },
        ...dataDefaultAxios,
      }

      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() => of<any>(mockResponse))

      await expect(
        service.solicitarMultiple({} as ISolicitudMultiple)
      ).rejects.toThrow('Error al recuperar datos del servicio')
    })
  })

  describe('verificarDocumento', () => {
    it('Debería verificar documento', async () => {
      const mockResponse = {
        data: {
          datos: {
            verificacionExitosa: true,
            registros: [
              {
                descripcion:
                  'Aprobación documento 5ea97572-31b7-4062-a88a-ef97493e7afc',
                hashDatos:
                  'c00567dc7149699fb6161ca8615a68496589150ee40c738b10208314c14e3852',
                fechaSolicitud: '30/10/2024 11:20:54.000',
                nroDocumento: '7582109',
                nombres: 'VERONICA',
                primerApellido: 'ARZE',
                segundoApellido: 'VARGAS',
                codigoOperacion:
                  'e522d9cd00395d4beaf942546aceace7a93a34100119c5ecf32c98d1b5b695a5',
                uuidBlockchain: '34c1cdc9-ef14-419a-b68d-aab8a0f29ac8',
                timestamp: '2024-10-30T15:21:14.471Z',
              },
            ],
          },
        },
      }

      jest
        .spyOn(httpService, 'get')
        .mockImplementation(() => of<any>(mockResponseEstado))

      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() => of<any>(mockResponse))

      const result = await service.verificarDocumento({
        archivo: 'JVBERi0xLjQKMSAwIG9iago8PAovVGl0bGUg...',
      })

      expect(result).toBeDefined()
      expect(httpService.post).toHaveBeenCalledWith('/documentos/verificar', {
        archivo: 'JVBERi0xLjQKMSAwIG9iago8PAovVGl0bGUg...',
      })
      expect(result).toEqual(mockResponse.data.datos)
      expect(result.verificacionExitosa).toBeTruthy()
    })

    it('Debería lanzar excepción si el servicio responde con error', async () => {
      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() =>
          throwError(() => new Error('Error en el servicio'))
        )

      await expect(
        service.verificarDocumento({} as IAprobacionVerificar)
      ).rejects.toThrow(ExternalServiceException)
    })

    it('Debería lanzar excepción si el servicio no devuelve datos', async () => {
      const mockResponse: AxiosResponse<any> = {
        data: { datos: null },
        ...dataDefaultAxios,
      }

      jest
        .spyOn(httpService, 'post')
        .mockImplementation(() => of<any>(mockResponse))

      await expect(
        service.verificarDocumento({} as IAprobacionVerificar)
      ).rejects.toThrow('Error al recuperar datos del servicio')
    })
  })

  describe('notificar', () => {
    it('Debería emitir el evento de notificación', async () => {
      const dto = {
        aceptado: true,
        verificado: true,
        uuidSolicitud: TextService.generateUuid(),
        nroDocumento: '123456789',
        fechaHoraSolicitud: dayjs().toISOString(),
        documentos: [
          {
            introducido: true,
            uuidDocumento: TextService.generateUuid(),
            mensaje: 'mensaje',
            hashDatos: 'hash',
            transactionId: TextService.generateUuid(),
            codigoOperacion: TextService.generateUuid(),
          },
        ],
      }

      await service.notificar(dto)

      expect(eventEmitter.emit).toHaveBeenCalledTimes(1)
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        NOTIFICACION_APROBACIONES_EVENT,
        dto
      )
    })
  })
})
