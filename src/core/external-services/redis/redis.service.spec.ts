import { Test, TestingModule } from '@nestjs/testing'
import { RedisService } from './redis.service'
import { RedisClient } from './redis.provider'

describe('RedisService', () => {
  let service: RedisService
  let client: jest.Mocked<RedisClient>

  beforeEach(async () => {
    client = {
      set: jest.fn(),
      get: jest.fn(),
      hset: jest.fn(),
      hget: jest.fn(),
      hgetall: jest.fn(),
      del: jest.fn(),
    } as any

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RedisService,
        {
          provide: 'REDIS_CLIENT',
          useValue: client,
        },
      ],
    }).compile()

    service = module.get<RedisService>(RedisService)
  })

  describe('set', () => {
    it('debe llamar a client.set sin expire', async () => {
      await service.set('key1', 'value1')
      expect(client.set).toHaveBeenCalledWith('key1', 'value1')
    })

    it('debe llamar a client.set con expire', async () => {
      await service.set('key2', 'value2', 60)
      expect(client.set).toHaveBeenCalledWith('key2', 'value2', 'EX', 60)
    })
  })

  describe('get', () => {
    it('debe devolver el valor almacenado', async () => {
      client.get.mockResolvedValue('value1')
      const result = await service.get('key1')
      expect(result).toBe('value1')
      expect(client.get).toHaveBeenCalledWith('key1')
    })

    it('debe devolver null si no existe la clave', async () => {
      client.get.mockResolvedValue(null)
      const result = await service.get('keyX')
      expect(result).toBeNull()
    })
  })

  describe('hset', () => {
    it('debe llamar a client.hset', async () => {
      const value = { field1: 'val1' }
      await service.hset('hash1', value)
      expect(client.hset).toHaveBeenCalledWith('hash1', value)
    })
  })

  describe('hget', () => {
    it('debe devolver el valor de un campo', async () => {
      client.hget.mockResolvedValue('fieldValue')
      const result = await service.hget('hash1', 'field1')
      expect(result).toBe('fieldValue')
      expect(client.hget).toHaveBeenCalledWith('hash1', 'field1')
    })
  })

  describe('hgetall', () => {
    it('debe devolver todos los campos del hash', async () => {
      const mockData = { field1: 'val1', field2: 'val2' }
      client.hgetall.mockResolvedValue(mockData)
      const result = await service.hgetall('hash1')
      expect(result).toEqual(mockData)
      expect(client.hgetall).toHaveBeenCalledWith('hash1')
    })
  })

  describe('del', () => {
    it('debe eliminar una clave', async () => {
      client.del.mockResolvedValue(1)
      const result = await service.del('key1')
      expect(result).toBe(1)
      expect(client.del).toHaveBeenCalledWith('key1')
    })
  })

  describe('getRedisClient', () => {
    it('debe devolver el cliente redis', () => {
      const result = service.getRedisClient()
      expect(result).toBe(client)
    })
  })
})
