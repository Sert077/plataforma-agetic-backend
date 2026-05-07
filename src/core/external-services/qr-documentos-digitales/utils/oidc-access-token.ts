import { ClientOidcService } from '@/core/authentication/oidc.client'
import { PreconditionFailedException } from '@nestjs/common'

export const OidcClientAccessToken = async () => {
  const cliente = await ClientOidcService.getInstance()

  if (!cliente) {
    throw new PreconditionFailedException('Error en el cliente de ciudadanía')
  }

  const tokenSet = await cliente.grant({
    grant_type: 'client_credentials',
  })

  return tokenSet
}
