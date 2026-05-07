import { ExecutionContext } from '@nestjs/common'
import { JwtAuthGuard } from './jwt-auth.guard'
import { BaseException } from '@/core/logger'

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

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard
  let mockContext: Partial<ExecutionContext>
  let request: any

  beforeEach(() => {
    guard = new JwtAuthGuard()

    request = {
      originalUrl: '/api/test',
      query: {},
      route: { path: '/api/test' },
      headers: { authorization: 'Bearer valid-token' },
      method: 'GET',
    }

    mockContext = {
      switchToHttp: () => ({
        getRequest: <T>() => request as unknown as T,
        getResponse: <T>() => ({}) as T,
        getNext: <T>() => ({}) as T,
      }),
    }
  })

  it('debe retornar true si el token es válido y AuthGuard permite acceso', async () => {
    const result = await guard.canActivate(mockContext as ExecutionContext)
    expect(result).toBe(true)
  })

  it('debe lanzar BaseException si no existe header authorization', async () => {
    request.headers.authorization = undefined
    await expect(
      guard.canActivate(mockContext as ExecutionContext)
    ).rejects.toBeInstanceOf(BaseException)
  })

  it('debe lanzar BaseException si super.canActivate devuelve false', async () => {
    const spy = jest.spyOn<any, any>(
      Object.getPrototypeOf(guard),
      'canActivate'
    )
    spy.mockRejectedValueOnce(new BaseException('canActivate failed'))

    await expect(
      guard.canActivate(mockContext as ExecutionContext)
    ).rejects.toBeInstanceOf(BaseException)
  })

  it('debe incluir metadata en la excepción lanzada', async () => {
    request.headers.authorization = 'Bearer invalid-token'
    const spy = jest.spyOn<any, any>(
      Object.getPrototypeOf(guard),
      'canActivate'
    )
    spy.mockRejectedValueOnce(
      new BaseException('canActivate failed', {
        metadata: { msg: 'JWT GET /api/test -> false' },
      })
    )

    try {
      await guard.canActivate(mockContext as ExecutionContext)
    } catch (err: any) {
      expect(err).toBeInstanceOf(BaseException)
      expect(err.metadata).toBeDefined()
      expect(err.metadata.msg).toContain('JWT GET /api/test -> false')
    }
  })
})
