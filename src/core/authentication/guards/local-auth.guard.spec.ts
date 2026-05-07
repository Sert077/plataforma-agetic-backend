import { ExecutionContext, UnauthorizedException } from '@nestjs/common'
import { LocalAuthGuard } from './local-auth.guard'
import { BaseException } from '@/core/logger'

// Mock de AuthGuard('local') para que no use passport real
jest.mock('@nestjs/passport', () => {
  return {
    AuthGuard: () =>
      class {
        // eslint-disable-next-line
        async canActivate() {
          return true
        }
      },
  }
})

describe('LocalAuthGuard', () => {
  let guard: LocalAuthGuard
  let mockContext: Partial<ExecutionContext>
  let request: any

  beforeEach(() => {
    guard = new LocalAuthGuard()

    request = {
      originalUrl: '/api/login',
      query: {},
      route: { path: '/api/login' },
      method: 'POST',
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
    const spy = jest.spyOn<any, any>(
      Object.getPrototypeOf(guard),
      'canActivate'
    )
    spy.mockRejectedValueOnce(new BaseException('Unauthorized'))

    await expect(
      guard.canActivate(mockContext as ExecutionContext)
    ).rejects.toBeInstanceOf(BaseException)
  })

  it('debe lanzar UnauthorizedException si super.canActivate lanza UnauthorizedException', async () => {
    const spy = jest.spyOn<any, any>(
      Object.getPrototypeOf(guard),
      'canActivate'
    )
    spy.mockRejectedValueOnce(new UnauthorizedException())

    await expect(
      guard.canActivate(mockContext as ExecutionContext)
    ).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('debe llamar al logger.audit cuando el usuario accede correctamente', async () => {
    const auditSpy = jest.spyOn(guard['logger'], 'audit').mockImplementation()

    await guard.canActivate(mockContext as ExecutionContext)

    expect(auditSpy).toHaveBeenCalledWith('authentication', {
      mensaje: 'Ingresó al sistema',
      metadata: {
        tipo: 'LOGIN BÁSICO',
        usuario: 'user123',
      },
    })
  })
})
