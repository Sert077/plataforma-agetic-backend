import { ExecutionContext } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { RolesGuard } from './rol.guard'

describe('RolesGuard', () => {
  let guard: RolesGuard
  let reflector: Reflector

  const mockContext = (userRoles: string[] = []) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ user: { roles: userRoles } }),
      }),
      getHandler: jest.fn(),
      getClass: jest.fn(),
    }) as unknown as ExecutionContext

  beforeEach(() => {
    reflector = new Reflector()
    guard = new RolesGuard(reflector)
  })

  it('debe retornar true si no hay roles requeridos', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined)

    const context = mockContext(['ADMIN'])
    const result = guard.canActivate(context)

    expect(result).toBe(true)
  })

  it('debe retornar true si el usuario tiene uno de los roles requeridos', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['ADMIN'])

    const context = mockContext(['ADMIN', 'USER'])
    const result = guard.canActivate(context)

    expect(result).toBe(true)
  })

  it('debe retornar false si el usuario no tiene los roles requeridos', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['ADMIN'])

    const context = mockContext(['USER'])
    const result = guard.canActivate(context)

    expect(result).toBe(false)
  })
})
