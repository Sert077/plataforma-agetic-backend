import { Test, TestingModule } from '@nestjs/testing'
import { LocalStrategy } from './local.strategy'
import { UnauthorizedException } from '@nestjs/common'
import { AuthenticationService } from '../service/authentication.service'

describe('LocalStrategy', () => {
  let strategy: LocalStrategy
  let authService: { validarUsuario: jest.Mock }

  beforeEach(async () => {
    authService = {
      validarUsuario: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocalStrategy,
        { provide: AuthenticationService, useValue: authService },
      ],
    }).compile()

    strategy = module.get<LocalStrategy>(LocalStrategy)
  })

  describe('constructor', () => {
    it('debe inicializar con campos usuario y contrasena', () => {
      // verificamos que la estrategia se construye con los campos correctos
      expect(strategy).toBeDefined()
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore (PassportStrategy internals)
      expect(strategy._usernameField).toBe('usuario')
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      expect(strategy._passwordField).toBe('contrasena')
    })
  })

  describe('validate', () => {
    it('debe retornar usuario si las credenciales son válidas', async () => {
      const mockUser = { id: 'user1', roles: ['admin'] }
      authService.validarUsuario.mockResolvedValue(mockUser)

      const result = await strategy.validate('testuser', 'testpass')

      expect(authService.validarUsuario).toHaveBeenCalledWith(
        'testuser',
        'testpass'
      )
      expect(result).toEqual({ id: 'user1', roles: ['admin'] })
    })

    it('debe lanzar UnauthorizedException si el usuario no existe', async () => {
      authService.validarUsuario.mockResolvedValue(null)

      await expect(
        strategy.validate('invaliduser', 'wrongpass')
      ).rejects.toThrow(UnauthorizedException)
    })
  })
})
