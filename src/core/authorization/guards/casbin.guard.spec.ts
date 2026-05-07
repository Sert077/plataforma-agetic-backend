import { ForbiddenException, UnauthorizedException } from '@nestjs/common'
import { CasbinGuard } from './casbin.guard'
import { ExecutionContext } from '@nestjs/common'
import { LoggerService } from '@/core/logger'

describe('CasbinGuard', () => {
  let guard: CasbinGuard
  let enforcerMock: { enforce: jest.Mock }
  let auditSpy: jest.SpyInstance

  const mockContext = {
    switchToHttp: () => ({
      getRequest: () => ({
        user: { id: 'u1', rol: 'ADMIN' },
        originalUrl: '/api/resource',
        query: {},
        route: { path: '/api/resource' },
        method: 'GET',
      }),
    }),
  } as unknown as ExecutionContext

  beforeEach(() => {
    enforcerMock = { enforce: jest.fn() }

    guard = new CasbinGuard(enforcerMock as any)

    // Espiamos el logger
    auditSpy = jest
      .spyOn(LoggerService.getInstance(), 'audit')
      .mockImplementation()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('debe permitir el acceso si enforce devuelve true', async () => {
    enforcerMock.enforce.mockResolvedValueOnce(true)

    const result = await guard.canActivate(mockContext)

    expect(result).toBe(true)
    expect(enforcerMock.enforce).toHaveBeenCalledWith(
      'ADMIN',
      '/api/resource',
      'GET'
    )
    expect(auditSpy).toHaveBeenCalledWith('casbin', {
      mensaje: 'Acceso permitido',
      metadata: {
        v0: 'ADMIN',
        v1: '/api/resource',
        v2: 'GET',
        usuario: 'u1',
      },
    })
  })

  it('debe lanzar UnauthorizedException si no existe user', async () => {
    const contextWithoutUser = {
      switchToHttp: () => ({
        getRequest: () => ({
          originalUrl: '/api/resource',
          query: {},
          route: { path: '/api/resource' },
          method: 'GET',
        }),
      }),
    } as unknown as ExecutionContext

    await expect(guard.canActivate(contextWithoutUser)).rejects.toThrow(
      UnauthorizedException
    )
  })

  it('debe lanzar ForbiddenException si enforce devuelve false', async () => {
    enforcerMock.enforce.mockResolvedValueOnce(false)

    await expect(guard.canActivate(mockContext)).rejects.toThrow(
      ForbiddenException
    )

    expect(auditSpy).toHaveBeenCalledWith('casbin', {
      mensaje: 'Acceso no autorizado',
      metadata: {
        v0: 'ADMIN',
        v1: '/api/resource',
        v2: 'GET',
        usuario: 'u1',
      },
    })
  })
})
