import { Test, TestingModule } from '@nestjs/testing'
import { VaultService } from './vault.service'
import { RabbitMQService } from '../broker/broker.service'
import { ConfigService } from '@nestjs/config'
import { PreconditionFailedException } from '@nestjs/common'
import { SecretoEntidadEnum } from './vault.enum'

describe('VaultService', () => {
  let service: VaultService
  let brokerService: { request: jest.Mock }
  let configService: { get: jest.Mock }

  beforeEach(async () => {
    brokerService = { request: jest.fn() }
    configService = { get: jest.fn((key) => `${key}_value`) }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VaultService,
        { provide: RabbitMQService, useValue: brokerService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile()

    service = module.get<VaultService>(VaultService)
  })

  describe('config', () => {
    it('debe retornar la configuración desde ConfigService', () => {
      const result = service.config()
      expect(result).toEqual({
        exchange: 'RABBITMQ_EXCHANGE_value',
        queue: 'RABBITMQ_QUEUE_value',
        key: 'RABBITMQ_KEY_value',
      })
    })
  })

  describe('valida', () => {
    it('debe retornar data si estado es true', () => {
      const data = { estado: true, ok: 'ok' }
      expect(service.valida(data)).toEqual(data)
    })

    it('debe lanzar PreconditionFailedException si estado es false', () => {
      const data = { estado: false, error: 'algo salió mal' }
      expect(() => service.valida(data)).toThrow(PreconditionFailedException)
    })
  })

  describe('crearSecretoEntidad', () => {
    it('debe llamar brokerService.request con CREAR', async () => {
      const mockResp = { estado: true, id: '123' }
      brokerService.request.mockResolvedValue(mockResp)

      const result = await service.crearSecretoEntidad('entidad1')

      expect(brokerService.request).toHaveBeenCalledWith(service.config(), {
        cmd: SecretoEntidadEnum.CREAR,
        data: { ruta: 'entidad1' },
      })
      expect(result).toEqual(mockResp)
    })
  })

  describe('encriptarConLlaveEntidad', () => {
    it('debe devolver ciphertext', async () => {
      const mockResp = { estado: true, ciphertext: 'encrypted' }
      brokerService.request.mockResolvedValue(mockResp)

      const result = await service.encriptarConLlaveEntidad({
        idEntidad: 'e1',
        data: 'secret',
      })

      expect(result).toBe('encrypted')
    })
  })

  describe('desencriptarConLlaveEntidad', () => {
    it('debe devolver los datos desencriptados', async () => {
      const plainObj = { data: 'valor' }
      const base64 = Buffer.from(JSON.stringify(plainObj)).toString('base64')

      const mockResp = { estado: true, plaintext: base64 }
      brokerService.request.mockResolvedValue(mockResp)

      const result = await service.desencriptarConLlaveEntidad({
        idEntidad: 'e1',
        data: 'encrypted',
      })

      expect(result).toBe('valor')
    })
  })

  describe('operaciones con secreto', () => {
    it('obtenerSecretoCampo debe devolver el campo solicitado', async () => {
      const mockResp = { estado: true, myField: 'expectedValue' }
      brokerService.request.mockResolvedValue(mockResp)

      const result = await service.obtenerSecretoCampo({
        campo: 'myField',
      } as any)

      expect(result).toBe('expectedValue')
    })

    it('crearSecreto debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.crearSecreto({ clave: 'c1' } as any)
      expect(result).toEqual(mockResp)
    })

    it('eliminarSecreto debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.eliminarSecreto({ clave: 'c1' } as any)
      expect(result).toEqual(mockResp)
    })
  })

  describe('cifrado', () => {
    it('encriptar debe devolver ciphertext', async () => {
      const mockResp = { estado: true, ciphertext: 'abc123' }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.encriptar({ data: 'secret' } as any)
      expect(result).toBe('abc123')
    })

    it('desencriptar debe devolver datos parseados', async () => {
      const plainObj = { data: 'desencriptado' }
      const base64 = Buffer.from(JSON.stringify(plainObj)).toString('base64')

      const mockResp = { estado: true, plaintext: base64 }
      brokerService.request.mockResolvedValue(mockResp)

      const result = await service.desencriptar({ data: 'encrypted' } as any)
      expect(result).toBe('desencriptado')
    })

    it('crearClaveCifrado debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.crearClaveCifrado({ clave: 'k1' } as any)
      expect(result).toEqual(mockResp)
    })

    it('rotarClaveDatosManual debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.rotarClaveDatosManual({ clave: 'k1' } as any)
      expect(result).toEqual(mockResp)
    })

    it('reempaquetarDatos debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.reempaquetarDatos({ clave: 'k1' } as any)
      expect(result).toEqual(mockResp)
    })

    it('obtenerConfigClaveCifrado debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.obtenerConfigClaveCifrado({
        clave: 'k1',
      } as any)
      expect(result).toEqual(mockResp)
    })

    it('generarClaveDatos debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.generarClaveDatos({ clave: 'k1' } as any)
      expect(result).toEqual(mockResp)
    })

    it('configuracionClave debe delegar en brokerService', async () => {
      const mockResp = { estado: true }
      brokerService.request.mockResolvedValue(mockResp)
      const result = await service.configuracionClave({ clave: 'k1' } as any)
      expect(result).toEqual(mockResp)
    })
  })
})
