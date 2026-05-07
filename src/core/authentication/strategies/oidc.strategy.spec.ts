import { UnauthorizedException } from '@nestjs/common'
import { OidcStrategy } from './oidc.strategy'
import { Messages } from '@/common/constants/response-messages'
import { Issuer, TokenSet, UserinfoResponse } from 'openid-client'

describe('OidcStrategy', () => {
  let strategy: OidcStrategy
  let authService: { validarOCrearUsuarioOidc: jest.Mock }
  let client: any

  beforeEach(() => {
    authService = {
      validarOCrearUsuarioOidc: jest.fn(),
    }
    const issuer = new Issuer({ issuer: 'http://fake-issuer' })
    client = new issuer.Client({
      client_id: 'test',
      client_secret: 'secret',
    })

    // mockeamos userinfo manualmente
    client.userinfo = jest.fn()
    strategy = new OidcStrategy(authService as any, client)
  })
  const baseUserInfo: UserinfoResponse<any> = {
    profile: {
      documento_identidad: {
        tipo_documento: 'CI',
        numero_documento: '123456',
        complemento: '',
      },
      nombre: {
        nombres: 'Juan',
        primer_apellido: 'Perez',
        segundo_apellido: 'Gomez',
      },
    },
    fecha_nacimiento: '01/01/2000',
    email: 'test@example.com',
    celular: '78945612',
    sub: 'uuid-123',
  }

  const tokenSet = { access_token: 'fake-token' } as TokenSet

  it('debe retornar usuario válido si los datos están completos', async () => {
    client.userinfo.mockResolvedValue(baseUserInfo)
    authService.validarOCrearUsuarioOidc.mockResolvedValue({
      id: 'user1',
      roles: ['admin'],
    })

    const result = await strategy.validate(tokenSet)

    expect(client.userinfo).toHaveBeenCalledWith(tokenSet)
    expect(authService.validarOCrearUsuarioOidc).toHaveBeenCalled()
    expect(result).toEqual({
      id: 'user1',
      roles: ['admin'],
      tokenSet,
    })
  })

  it('debe lanzar error si falta documento_identidad', async () => {
    client.userinfo.mockResolvedValue({
      ...baseUserInfo,
      profile: {},
    })

    await expect(strategy.validate(tokenSet)).rejects.toThrow(
      /documento_identidad/
    )
  })

  it('debe lanzar UnauthorizedException si usuario no tiene roles', async () => {
    client.userinfo.mockResolvedValue(baseUserInfo)
    authService.validarOCrearUsuarioOidc.mockResolvedValue({
      id: 'user1',
      roles: [],
    })

    await expect(strategy.validate(tokenSet)).rejects.toThrow(
      new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
    )
  })
})
