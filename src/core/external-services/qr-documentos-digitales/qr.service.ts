import { BaseService } from '../../../common/base'
import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { ExternalServiceException } from '../../../common/exceptions'
import { QRInterface } from './qr.interface'
import {
  AnularDto,
  AnularResult,
  ConfirmacionQR,
  ConfirmacionQRResult,
  CuerpoQRDto,
  ExitoQR,
  QRGenerarResult,
} from './qr.dto'
import { firstValueFrom, map } from 'rxjs'
import { OidcClientAccessToken } from './utils/oidc-access-token'
import { RedisService } from '../redis/redis.service'
import { TextService } from '@/common/lib/text.service'

@Injectable()
export class QRService extends BaseService implements QRInterface {
  constructor(
    private readonly httpService: HttpService,
    private readonly redisService: RedisService
  ) {
    super()
  }

  async generarQR(data: CuerpoQRDto): Promise<ExitoQR> {
    try {
      const datosEnviar = {
        url: '/qr/generar',
        method: 'POST',
        data: data,
      }

      const respuesta: QRGenerarResult = await firstValueFrom(
        this.httpService
          .request(datosEnviar)
          .pipe(map((response) => response.data))
      )

      if (!respuesta.finalizado)
        throw new PreconditionFailedException(
          respuesta.mensaje || 'Error al generar QR.'
        )

      return respuesta.datos
    } catch (error) {
      throw new ExternalServiceException(
        'Ocurrió un error al generar QR:',
        error
      )
    }
  }

  async confirmacionQR(data: ConfirmacionQR): Promise<ConfirmacionQRResult> {
    this.logger.info('---------- Confirmar QR ----------')

    try {
      const datosEnviar = {
        url: '/qr/confirmacion',
        method: 'POST',
        data: data,
      }

      const respuesta: ConfirmacionQRResult = await firstValueFrom(
        this.httpService
          .request(datosEnviar)
          .pipe(map((response) => response.data))
      )

      if (!respuesta.finalizado)
        throw new PreconditionFailedException(
          respuesta.mensaje || 'Error al confirmar QR.'
        )

      return respuesta
    } catch (error) {
      throw new ExternalServiceException(
        'Ocurrió un error al confirmar QR:',
        error
      )
    }
  }

  async renovarAccessToken() {
    const key = await TextService.hashing('access_token')
    const accessToken = await this.redisService.get(key)

    if (!accessToken) {
      const tokenSet = await OidcClientAccessToken()

      if (!tokenSet.access_token)
        throw new PreconditionFailedException('Error en el token de ciudadanía')

      await this.redisService.set(
        key,
        tokenSet.access_token,
        tokenSet.expires_in
      )

      return tokenSet.access_token
    } else {
      return accessToken
    }
  }

  async anularQR(data: AnularDto): Promise<AnularResult> {
    this.logger.info(`Anular QR -> ${data.codigoTransaccion}`)
    try {
      const datosEnviar = {
        url: '/qr/anulacion',
        method: 'POST',
        data: data,
      }

      const respuesta: AnularResult = await firstValueFrom(
        this.httpService
          .request(datosEnviar)
          .pipe(map((response) => response.data))
      )

      if (!respuesta.finalizado)
        throw new PreconditionFailedException(
          respuesta.mensaje || 'Error al anular el QR.'
        )

      return respuesta
    } catch (error) {
      throw new ExternalServiceException(
        'Ocurrió un error al anular QR:',
        error
      )
    }
  }
}
