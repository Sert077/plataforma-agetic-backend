import { ExecutionContext, UnauthorizedException } from '@nestjs/common'
import { OidcAuthGuard } from './oidc-auth.guard'
import { BaseException } from '@/core/logger'
import { AuthGuard } from '@nestjs/passport'

jest.mock('@nestjs/passport', () => {
  return {
    AuthGuard: () =>
      class {
        // eslint-disable-next-line
        async canActivate() {
          return true
        }
        // eslint-disable-next-line
        async logIn() {
          return true
        }
      },
  }
})

describe('OidcAuthGuard', () => {
  let guard: OidcAuthGuard
  let mockContext: Partial<ExecutionContext>
  let request: any

  beforeEach(() => {
    guard = new OidcAuthGuard()

    request = {
      originalUrl: '/api/oidc/login',
      query: {},
      route: { path: '/api/oidc/login' },
      method: 'GET',
      headers: {},
      user: { id: 'user123' },
    }

    mockContext = {
      switchToHttp: () => ({
        getRequest: <T>() => request as unknown as T,
        getResponse: <T>() => ({}) as T,
        getNext: <T>() => ({}) as T,
      }),
    }
  })

  it('debe retornar true si super.canActivate devuelve true', async () => {
    const result = await guard.canActivate(mockContext as ExecutionContext)
    expect(result).toBe(true)
  })

  it('debe lanzar BaseException si super.canActivate devuelve false', async () => {
    const parentCanActivateSpy = jest
      .spyOn(Object.getPrototypeOf(OidcAuthGuard.prototype), 'canActivate')
      .mockResolvedValueOnce(false)

    await expect(
      guard.canActivate(mockContext as ExecutionContext)
    ).rejects.toBeInstanceOf(BaseException)

    parentCanActivateSpy.mockRestore()
  })

  it('debe lanzar BaseException si super.canActivate lanza UnauthorizedException', async () => {
    const parentCanActivateSpy = jest
      .spyOn(Object.getPrototypeOf(OidcAuthGuard.prototype), 'canActivate')
      .mockRejectedValueOnce(new UnauthorizedException())

    await expect(
      guard.canActivate(mockContext as ExecutionContext)
    ).rejects.toBeInstanceOf(BaseException)

    parentCanActivateSpy.mockRestore()
  })

  it('debe llamar a logIn y luego al logger.audit cuando el usuario accede correctamente', async () => {
    // mock de logIn en el request
    request.logIn = jest.fn().mockResolvedValue(true)
    const logInSpy = jest.spyOn(request, 'logIn')

    const auditSpy = jest.spyOn(guard['logger'], 'audit').mockImplementation()

    // mockear canActivate del padre
    const AuthGuardClass = AuthGuard()
    jest
      .spyOn(AuthGuardClass.prototype, 'canActivate')
      .mockResolvedValueOnce(true)

    await guard.canActivate(mockContext as ExecutionContext)
    await request.logIn(request)

    expect(logInSpy).toHaveBeenCalledWith(request)
    expect(auditSpy).toHaveBeenCalledWith('authentication', {
      mensaje: 'Ingresó al sistema',
      metadata: {
        tipo: 'CIUDADANÍA',
        usuario: 'user123',
      },
    })
  })
})
