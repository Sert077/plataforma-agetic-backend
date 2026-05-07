import { ConfigService } from '@nestjs/config'
import { BaseService } from '../../../common/base'
import { GatewayEvents } from '../gateway.events'
import { Inject } from '@nestjs/common'

export class socktService extends BaseService {
  constructor(
    private readonly socket: GatewayEvents,
    @Inject(ConfigService)
    private readonly configService: ConfigService
  ) {
    super()
  }

  emitir(evento: string, datos: any) {
    try {
      return this.socket.server.emit(evento, datos)
    } catch (error) {
      this.logger.error(
        `Error al enviar evento socket: ${evento} -> error: ${error}`
      )
    }
  }

  async enviar(nameWebSocket: string, idRol?: string) {
    try {
      await this.socket.server.emit(
        idRol
          ? `${this.configService.get(`${nameWebSocket}`)}-${idRol}`
          : `${this.configService.get(`${nameWebSocket}`)}`,
        'Actualización de formulario'
      )
      this.logger.info([
        '------------ Se envia socket de actualizacion ------------',
      ])
    } catch (error) {
      this.logger.error(
        `Error al enviar evento socket: ${this.configService.get(`${nameWebSocket}`)}-${idRol} - Actualización de formulario -> error: ${error}`
      )
    }
  }

  async refreshTramiteCertificacion(idTramiteCertificacion: string) {
    try {
      await this.socket.server.emit(idTramiteCertificacion)
      this.logger.info([
        `------------ Se envia socket de refresh del tramite certificacion ${idTramiteCertificacion} ------------`,
      ])
    } catch (error) {
      this.logger.error(
        `Error al enviar evento socket: ${this.configService.get(`refresh`)} - Refresh Tramite certificacion -> error: ${error}`
      )
    }
  }
}
