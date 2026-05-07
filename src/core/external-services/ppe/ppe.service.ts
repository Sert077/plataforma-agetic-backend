import { Injectable } from '@nestjs/common'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { map } from 'rxjs/operators'
import { HttpService } from '@nestjs/axios'
import { Observable, firstValueFrom } from 'rxjs'
import { ExternalServiceException } from '../../../common/exceptions'
import { BaseService } from '../../../common/base'
import { PagoDto } from './dto/realizar-pago.dto'
import {
  RespuestaConsultaPagoDto,
  RespuestaPagoDto,
} from './dto/respuesta-pago.dto'
import { NotificacionDto } from './dto/notificacion.dto'
import { HeadersPPE } from './dto/parametros.dto'

export const NOTIFICACION_PPE_EVENT = 'notificacion.ppe'

@Injectable()
export class PPEService extends BaseService {
  constructor(
    private httpService: HttpService,
    private eventEmitter: EventEmitter2
  ) {
    super()
  }

  /**
   * Metodo realizar un pago
   * @param datosPago Un objeto con todos los datos para realizar un pago
   * @param encabezados Un objeto con los encabezados de autorización
   */
  async realizarPago(datosPago: PagoDto, encabezados: HeadersPPE) {
    const headers = {
      Authorization: encabezados.authorization,
      ...(encabezados.xCptAuthorization && {
        'x-cpt-authorization': encabezados.xCptAuthorization,
      }),
      'Content-Type': 'application/json',
    }

    try {
      const response: Observable<RespuestaPagoDto> = this.httpService
        .post('/transaccion/deuda/', datosPago, { headers })
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      this.logger.auditInfo('PPE', 'Se realizó la transacción')
      return result
    } catch (error) {
      this.logger.auditError('PPE', 'Falló al realizar la transacción', {
        status: error.response?.status,
        data: error.response?.data,
      })
      const mensaje = 'Ocurrió un error al realizar la transacción'
      throw new ExternalServiceException('PPE', error, mensaje)
    }
  }

  /**
   * Metodo para obtener el estado de una transacción
   * @param codigoTransaccion El código de transacción
   * @param encabezados Un objeto con los encabezados de autorización
   */
  async getEstadoTransaccion(
    codigoTransaccion: string,
    encabezados: HeadersPPE
  ) {
    const headers = {
      Authorization: encabezados.authorization,
      'x-cpt-authorization': encabezados.xCptAuthorization,
      'Content-Type': 'application/json',
    }

    try {
      const response: Observable<RespuestaConsultaPagoDto> = this.httpService
        .get(`/consulta/estado/${codigoTransaccion}`, {
          headers,
        })
        .pipe(map((res) => res.data))
      const result = await firstValueFrom(response)
      return result
    } catch (error) {
      const mensaje = 'Ocurrió un error al obtener estado transacción'
      throw new ExternalServiceException('PPE', error, mensaje)
    }
  }

  notificar(notificacionDto: NotificacionDto) {
    this.eventEmitter.emit(NOTIFICACION_PPE_EVENT, notificacionDto)
  }
}
