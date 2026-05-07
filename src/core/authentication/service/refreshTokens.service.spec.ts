import { Test, TestingModule } from '@nestjs/testing'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { NotFoundException, UnauthorizedException } from '@nestjs/common'
import dayjs from 'dayjs'

import { RefreshTokensService } from './refreshTokens.service'
import { RefreshTokensRepository } from '../repository/refreshTokens.repository'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { RedisService } from '@/core/external-services/redis/redis.service'

jest.mock('@/common/lib/text.service', () => ({
  TextService: {
    generateNanoId: jest.fn(() => 'nano-id'),
    // eslint-disable-next-line
    hashing: jest.fn(async (val) => 'hash-' + val),
  },
}))

describe('RefreshTokensService', () => {
  let service: RefreshTokensService
  let refreshTokensRepository: jest.Mocked<RefreshTokensRepository>
  let usuarioService: jest.Mocked<UsuarioService>
  let jwtService: jest.Mocked<JwtService>

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokensService,
        {
          provide: RefreshTokensRepository,
          useValue: {
            crear: jest.fn(),
            findById: jest.fn(),
            eliminar: jest.fn(),
            eliminarTokensCaducos: jest.fn(),
          },
        },
        {
          provide: UsuarioService,
          useValue: {
            buscarUsuarioId: jest.fn(),
            obtenerRolActual: jest.fn(),
            obtenerEntidadPorUsuarioRol: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            verify: jest.fn(),
            decode: jest.fn(),
            sign: jest.fn(() => 'signed-token'),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              switch (key) {
                case 'REFRESH_TOKEN_EXPIRES_IN':
                  return '3600000'
                case 'JWT_SECRET':
                  return 'jwt-secret'
                case 'JWT_EXPIRES_IN':
                  return 300000
                case 'REFRESH_TOKEN_ROTATE_IN':
                  return '1000'
                default:
                  return null
              }
            }),
          },
        },
        {
          provide: RedisService,
          useValue: {
            set: jest.fn(),
          },
        },
      ],
    }).compile()

    service = module.get<RefreshTokensService>(RefreshTokensService)
    refreshTokensRepository = module.get(
      RefreshTokensRepository
    ) as jest.Mocked<RefreshTokensRepository>
    usuarioService = module.get(UsuarioService) as jest.Mocked<UsuarioService>
    jwtService = module.get(JwtService) as jest.Mocked<JwtService>
  })

  describe('create', () => {
    it('debe crear un refresh token con TTL configurado', async () => {
      const mockToken = { id: '123' }
      refreshTokensRepository.crear.mockResolvedValue(mockToken as any)

      const result = await service.create('grant-id')

      expect(refreshTokensRepository.crear).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'nano-id',
          grantId: 'grant-id',
          isRevoked: false,
        })
      )
      expect(result).toEqual(mockToken)
    })
  })

  describe('createAccessToken', () => {
    const mockRefreshToken = {
      id: 'rt1',
      grantId: 'user-1',
      expiresAt: dayjs().add(1, 'hour').toDate(),
    }

    const mockUsuario = {
      id: 'user-1',
      roles: [{ idRol: 'rol1', rol: 'ADMIN' }],
    }

    beforeEach(() => {
      refreshTokensRepository.findById.mockResolvedValue(
        mockRefreshToken as any
      )
      usuarioService.buscarUsuarioId.mockResolvedValue(mockUsuario as any)
      usuarioService.obtenerRolActual.mockReturnValue({
        idRol: 'rol1',
        rol: 'ADMIN',
      } as any)
      usuarioService.obtenerEntidadPorUsuarioRol.mockResolvedValue({
        entidad: { id: 'ent1', nombre: 'Entidad' },
      } as any)
      jwtService.decode.mockReturnValue({ idRol: 'rol1' } as any)
      jwtService.verify.mockReturnValue(true as any)
    })

    it('debe lanzar NotFound si el refresh token no existe', async () => {
      refreshTokensRepository.findById.mockResolvedValue(null)
      await expect(
        service.createAccessToken('notfound', { token: 't' } as any)
      ).rejects.toThrow(NotFoundException)
    })

    it('debe lanzar Unauthorized si el refresh token expiró', async () => {
      refreshTokensRepository.findById.mockResolvedValue({
        ...mockRefreshToken,
        expiresAt: dayjs().subtract(1, 'hour').toDate(),
      } as any)

      await expect(
        service.createAccessToken('rt1', { token: 't' } as any)
      ).rejects.toThrow(UnauthorizedException)
    })

    it('debe lanzar Unauthorized si el token JWT es inválido', async () => {
      jwtService.verify.mockImplementation(() => {
        // eslint-disable-next-line
        throw { name: 'JsonWebTokenError' }
      })

      await expect(
        service.createAccessToken('rt1', { token: 'bad-token' } as any)
      ).rejects.toThrow(UnauthorizedException)
    })

    it('debe crear un access token válido y rotar refresh token', async () => {
      refreshTokensRepository.crear.mockResolvedValue({ id: 'new-rt' } as any)
      const soonExpire = {
        ...mockRefreshToken,
        expiresAt: dayjs().add(500, 'ms').toDate(),
      }
      refreshTokensRepository.findById.mockResolvedValue(soonExpire as any)

      const result = await service.createAccessToken('rt1', {
        token: 'valid-token',
      } as any)

      expect(result.refresh_token).toEqual({ id: 'new-rt' })
    })

    it('debe crear un access token válido y NO rotar refresh token si sigue vigente', async () => {
      refreshTokensRepository.findById.mockResolvedValue(
        mockRefreshToken as any
      ) // 1 hora
      const result = await service.createAccessToken('rt1', {
        token: 'valid-token',
      } as any)

      expect(result.refresh_token).toBeNull()
    })
  })

  describe('removeByid', () => {
    it('debe eliminar si existe el refresh token', async () => {
      refreshTokensRepository.findById.mockResolvedValue({ id: 'rt1' } as any)
      refreshTokensRepository.eliminar.mockResolvedValue({
        deleted: true,
      } as any)

      const result = await service.removeByid('rt1')
      expect(result).toEqual({ deleted: true })
    })

    it('debe retornar objeto vacío si no existe el refresh token', async () => {
      refreshTokensRepository.findById.mockResolvedValue(null)

      const result = await service.removeByid('nope')
      expect(result).toEqual({})
    })
  })

  describe('eliminarCaducos', () => {
    it('debe ejecutar eliminarTokensCaducos', async () => {
      refreshTokensRepository.eliminarTokensCaducos.mockResolvedValue(
        'done' as any
      )
      const result = await service.eliminarCaducos()
      expect(result).toBe('done')
    })
  })
})
