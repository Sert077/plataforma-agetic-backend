import { Test, TestingModule } from '@nestjs/testing'
import { JwtStrategy } from './jwt.strategy'
import { ConfigService } from '@nestjs/config'
import { RedisService } from '@/core/external-services/redis/redis.service'
import { UnauthorizedException } from '@nestjs/common'
import { TextService } from '@/common/lib/text.service'

describe('JwtStrategy', () => {
  let strategy: JwtStrategy
  let redisService: { get: jest.Mock }
  let configService: { get: jest.Mock }

  beforeEach(async () => {
    redisService = { get: jest.fn() }
    configService = { get: jest.fn().mockReturnValue('super-secret') }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: ConfigService, useValue: configService },
        { provide: RedisService, useValue: redisService },
      ],
    }).compile()

    strategy = module.get<JwtStrategy>(JwtStrategy)
  })

  describe('constructor', () => {
    it('debe inicializar con secret correcto', () => {
      expect(configService.get).toHaveBeenCalledWith('JWT_SECRET')
    })
  })

  describe('validate', () => {
    const req: any = {
      headers: { authorization: 'Bearer fake-token' },
    }

    const payload = {
      id: 'user1',
      roles: ['admin'],
      idRol: 'rol1',
      rol: 'Administrador',
      idEntidad: 'ent1',
      entidad: 'EntidadTest',
      exp: 123456,
      iat: 123000,
    }

    it('debe retornar usuario si el hashToken existe en redis', async () => {
      // mock de hashing
      jest.spyOn(TextService, 'hashing').mockResolvedValue('hashed-token')
      redisService.get.mockResolvedValue('hashed-token')

      const result = await strategy.validate(req, payload)

      expect(TextService.hashing).toHaveBeenCalledWith('Bearer fake-token')
      expect(redisService.get).toHaveBeenCalledWith('hashed-token')
      expect(result).toEqual(payload)
    })

    it('debe lanzar UnauthorizedException si el token no está en redis', async () => {
      jest.spyOn(TextService, 'hashing').mockResolvedValue('hashed-token')
      redisService.get.mockResolvedValue(null)

      await expect(strategy.validate(req, payload)).rejects.toThrow(
        UnauthorizedException
      )
    })
  })
})
