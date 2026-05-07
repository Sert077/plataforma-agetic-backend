import {
  createParamDecorator,
  ExecutionContext,
  PreconditionFailedException,
  UnauthorizedException,
} from '@nestjs/common'
import { TokenSet } from 'openid-client'
import { ClientOidcService } from '../oidc.client'

export const OidcAccessToken = createParamDecorator(
  async (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest()
    const tokenSet: TokenSet = request.session?.passport?.user?.tokenSet || null
    if (!tokenSet) {
      throw new UnauthorizedException(
        'El usuario debe estar autenticado con ciudadanía digital'
      )
    }

    const newTokenSet = new TokenSet(tokenSet)
    if (newTokenSet.expired()) {
      const cliente = await ClientOidcService.getInstance()
      if (!cliente) {
        throw new PreconditionFailedException('Error en datos del cliente')
      }

      const rt = newTokenSet.refresh_token || ''
      const respuesta: TokenSet = await cliente.refresh(rt)
      request.session.passport.user.tokenSet = respuesta

      return respuesta.access_token
    }

    return tokenSet.access_token
  }
)
