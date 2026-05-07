import { HttpService } from '@nestjs/axios'
import { Injectable } from '@nestjs/common'
import { firstValueFrom, map } from 'rxjs'
import {
  IAprobacionVerificar,
  IRespuestaSolicitud,
  IRespuestaVerificar,
  ISolicitudMultiple,
} from './types'
import { NotificacionMultipleDto } from './dto/aprobacion.dto'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { BaseService } from '@/common/base'
import { ExternalServiceException } from '@/common/exceptions'

export const NOTIFICACION_APROBACIONES_EVENT = 'notificacion.aprobaciones'

@Injectable()
export class AprobacionCDService extends BaseService {
  constructor(
    private httpService: HttpService,
    private eventEmitter: EventEmitter2
  ) {
    super()
  }

  async verificarEstado() {
    try {
      const respuesta = await firstValueFrom(
        this.httpService.get('/estado').pipe(map((response) => response.data))
      )

      const resultado = respuesta

      if (!resultado) {
        return Promise.reject(Error('Error al recuperar datos del servicio'))
      }

      return resultado
    } catch (error) {
      const mensaje = 'No existe conexión con el servicio del Aprobador'
      throw new ExternalServiceException('APROBACIONES', error, mensaje)
    }
  }

  async solicitarMultiple(
    datos: ISolicitudMultiple
  ): Promise<IRespuestaSolicitud> {
    await this.verificarEstado()
    try {
      const respuesta = await firstValueFrom(
        this.httpService
          .post('/solicitudes/multiples', datos)
          .pipe(map((response) => response.data))
      )

      const resultado = respuesta.datos

      if (!resultado) {
        return Promise.reject(Error('Error al recuperar datos del servicio'))
      }

      return resultado
    } catch (error) {
      const mensaje = 'Ocurrió un error al solicitar aprobación multiple'
      throw new ExternalServiceException(
        'APROBACIONES:SOLICITUD-MULTIPLE',
        error,
        mensaje
      )
    }
  }

  async verificarDocumento(
    datos: IAprobacionVerificar
  ): Promise<IRespuestaVerificar> {
    await this.verificarEstado()
    try {
      const respuesta = await firstValueFrom(
        this.httpService
          .post('/documentos/verificar', datos)
          .pipe(map((response) => response.data))
      )

      const resultado = respuesta.datos

      if (!resultado) {
        return Promise.reject(Error('Error al recuperar datos del servicio'))
      }

      return resultado
    } catch (error) {
      const mensaje = 'Ocurrió un error al verificar documento'
      throw new ExternalServiceException(
        'APROBACIONES:VERIFICAR-DOCUMENTO',
        error,
        mensaje
      )
    }
  }

  async notificar(notificacionMultipleDto: NotificacionMultipleDto) {
    await this.eventEmitter.emit(
      NOTIFICACION_APROBACIONES_EVENT,
      notificacionMultipleDto
    )
  }
}
