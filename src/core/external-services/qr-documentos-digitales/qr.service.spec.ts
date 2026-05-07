import { Test, TestingModule } from '@nestjs/testing'
import { QRService } from './qr.service'
import { AnularDto, ConfirmacionQR, CuerpoQRDto } from './qr.dto'
import { HttpModule, HttpService } from '@nestjs/axios'
import { RedisService } from '../redis/redis.service'
import { of, throwError } from 'rxjs'
import { TextService } from '@/common/lib/text.service'
import dayjs from 'dayjs'
import { ExternalServiceException } from '@/common/exceptions'
import { ClientOidcService } from '@/core/authentication/oidc.client'
import { PreconditionFailedException } from '@nestjs/common'

describe('QRService', () => {
  let service: QRService
  let httpService: HttpService
  let redisService: RedisService

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QRService,
        {
          provide: RedisService,
          useValue: {
            get: jest
              .fn()
              .mockResolvedValueOnce('accessToken')
              .mockResolvedValueOnce(null),
            set: jest.fn(),
          },
        },
      ],
      imports: [HttpModule],
    }).compile()

    service = module.get<QRService>(QRService)
    httpService = module.get<HttpService>(HttpService)
    redisService = module.get<RedisService>(RedisService)
  })

  describe('generarQR', () => {
    const cuerpoQRDto: CuerpoQRDto = {
      accessToken: 'accessToken',
      mostrarEnlace: true,
      codigoTransaccion: TextService.generateUuid(),
      documentoDigital: {
        codigoDocumento: 'COD-01',
        nombreDocumento: 'NOMBRE-01',
        validez: {
          fechaEmision: dayjs().format('DD/MM/YYYY'),
          fechaExpiracion: dayjs().add(1, 'day').format('DD/MM/YYYY'),
        },
        titulares: [
          {
            nombreCompleto: 'Nombre titular',
            tipoDocumento: 'CI',
            numeroDocumento: '12345678',
            rol: 'SOLICITANTE',
          },
        ],
        metadatos: [],
      },
    }

    it('Debería generar un qr', async () => {
      const mockData = {
        data: {
          finalizado: true,
          mensaje: 'QR generado',
          datos: { qrImagen: 'JVBERi0xLjQKMSAwIG9iago8PAovVGl0bGUg...' },
        },
      }

      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() => of<any>(mockData))

      const result = await service.generarQR(cuerpoQRDto)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('qrImagen')
      expect(result.qrImagen).toBe(mockData.data.datos.qrImagen)
    })

    it('Debería lanzar excepción si el servicio responde con error', async () => {
      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() =>
          throwError(() => new Error('Error en el servicio'))
        )

      await expect(service.generarQR(cuerpoQRDto)).rejects.toThrow(
        ExternalServiceException
      )
    })

    it('Debería lanzar excepción si el servicio devuelve finalizado false', async () => {
      const mockData = {
        data: {
          finalizado: false,
          datos: null,
        },
      }

      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() => of<any>(mockData))

      await expect(service.generarQR(cuerpoQRDto)).rejects.toThrow(
        'Error al generar QR.'
      )
    })
  })

  describe('confirmacionQR', () => {
    const confirmacionQR: ConfirmacionQR = {
      codigoTransaccion: TextService.generateUuid(),
    }

    it('Debería confirmar el qr', async () => {
      const mockData = {
        data: {
          finalizado: true,
          mensaje: 'QR confirmado',
          datos: { codigoTransaccion: confirmacionQR.codigoTransaccion },
        },
      }

      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() => of<any>(mockData))

      const result = await service.confirmacionQR(confirmacionQR)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado', mockData.data.finalizado)
      expect(result).toHaveProperty('mensaje', mockData.data.mensaje)
      expect(result).toHaveProperty('datos')
      expect(result.datos).toHaveProperty(
        'codigoTransaccion',
        confirmacionQR.codigoTransaccion
      )
    })

    it('Debería lanzar excepción si el servicio responde con error', async () => {
      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() =>
          throwError(() => new Error('Error en el servicio al confirmar qr'))
        )

      await expect(service.confirmacionQR(confirmacionQR)).rejects.toThrow(
        ExternalServiceException
      )
    })

    it('Debería lanzar excepción si el servicio devuelve finalizado false', async () => {
      const mockData = {
        data: {
          finalizado: false,
          datos: null,
        },
      }

      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() => of<any>(mockData))

      await expect(service.confirmacionQR(confirmacionQR)).rejects.toThrow(
        'Error al confirmar QR.'
      )
    })
  })

  describe('renovarAccessToken', () => {
    it('Debería renovar el access token', async () => {
      const accessToken = await service.renovarAccessToken()

      expect(accessToken).toBeDefined()
    })

    it('Debería lanzar excepción si no existe cliente de ciudadanía', async () => {
      jest.spyOn(redisService, 'get').mockResolvedValue(null)
      jest.spyOn(ClientOidcService, 'getInstance').mockResolvedValue(undefined)

      await expect(service.renovarAccessToken()).rejects.toThrow(
        PreconditionFailedException
      )
      await expect(service.renovarAccessToken()).rejects.toThrow(
        'Error en el cliente de ciudadanía'
      )
    })

    it('Debería lanzar excepción si no existe access token', async () => {
      jest.spyOn(redisService, 'get').mockResolvedValue(null)
      const fakeTokenSet = { access_token: null, expires_in: 3600 }

      jest.spyOn(ClientOidcService, 'getInstance').mockResolvedValue({
        grant: jest.fn().mockResolvedValue(fakeTokenSet),
      } as any)

      await expect(service.renovarAccessToken()).rejects.toThrow(
        PreconditionFailedException
      )
      await expect(service.renovarAccessToken()).rejects.toThrow(
        'Error en el token de ciudadanía'
      )
    })

    it('debería guardar en redis y devolver un nuevo token si no hay en cache', async () => {
      const key = 'hashed_key'
      const fakeTokenSet = { access_token: 'nuevo_token', expires_in: 3600 }

      jest.spyOn(TextService, 'hashing').mockResolvedValue(key)
      jest.spyOn(redisService, 'get').mockResolvedValue(null) // Simular que no hay token en cache
      jest.spyOn(redisService, 'set').mockResolvedValue(undefined) // Simular guardar en cache
      jest.spyOn(ClientOidcService, 'getInstance').mockResolvedValue({
        grant: jest.fn().mockResolvedValue(fakeTokenSet),
      } as any)

      const result = await service.renovarAccessToken()

      expect(redisService.set).toHaveBeenCalledWith(
        key,
        fakeTokenSet.access_token,
        fakeTokenSet.expires_in
      )
      expect(result).toBe(fakeTokenSet.access_token)
    })
  })

  describe('anularQR', () => {
    const anularDto: AnularDto = {
      codigoTransaccion: TextService.generateUuid(),
    }
    it('Debería anular un qr correctamente', async () => {
      const mockData = {
        data: {
          finalizado: true,
          mensaje: 'El QR se anuló correctamente.',
        },
      }

      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() => of<any>(mockData))

      const result = await service.anularQR(anularDto)

      expect(result).toBeDefined()
      expect(result).toHaveProperty('finalizado', mockData.data.finalizado)
      expect(result).toHaveProperty('mensaje', mockData.data.mensaje)
      expect(result.finalizado).toBeTruthy()
    })

    it('Debería lanzar excepción si el servicio responde con error', async () => {
      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() =>
          throwError(() => new Error('Error en el servicio al anular qr'))
        )

      await expect(service.anularQR(anularDto)).rejects.toThrow(
        ExternalServiceException
      )
    })

    it('Debería lanzar excepción si el servicio devuelve finalizado false', async () => {
      const mockData = {
        data: {
          finalizado: false,
          mensaje: 'El QR no se pudo anular.',
        },
      }

      // mock mensaje de error del servicio
      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() => of<any>(mockData))

      await expect(service.anularQR(anularDto)).rejects.toThrow(
        'El QR no se pudo anular.'
      )

      // mock mensaje de error por defecto
      jest
        .spyOn(httpService, 'request')
        .mockImplementation(() => of<any>({ data: { finalizado: false } }))

      await expect(service.anularQR(anularDto)).rejects.toThrow(
        'Error al anular el QR.'
      )
    })
  })
})
