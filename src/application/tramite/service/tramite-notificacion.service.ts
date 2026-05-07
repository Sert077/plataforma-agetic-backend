import { BaseService } from '@/common/base'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { TramiteNotificacionRepository } from '../repository/tramite-notificacion.repository'
import { TramiteNotificacionDto } from '../dto'

@Injectable()
export class TramiteNotificacionService extends BaseService {
  constructor(
    @Inject(TramiteNotificacionRepository)
    private notificacionRepositorio: TramiteNotificacionRepository
  ) {
    super()
  }

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    const notificacion = await this.notificacionRepositorio.buscarPorId(
      id,
      transaccion
    )
    if (!notificacion) throw new NotFoundException('Notificación no encontrada')
    return notificacion
  }

  async crear(
    notificacionDto: TramiteNotificacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.notificacionRepositorio.crear(
      notificacionDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async actualizar(
    id: string,
    notificacionDto: Partial<TramiteNotificacionDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.notificacionRepositorio.actualizar(
      id,
      notificacionDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerPorPaso(idTramitePaso: string, transaccion?: EntityManager) {
    const notificacion = await this.notificacionRepositorio.obtenerPorPaso(
      idTramitePaso,
      transaccion
    )
    if (!notificacion) throw new NotFoundException('Notificación no encontrada')
    return notificacion
  }

  validarEstructura(bodyConfigurado: any, bodyRecibido: any) {
    const configuradoKeys = Object.keys(bodyConfigurado)
    const recibidoKeys = Object.keys(bodyRecibido)

    this.logger.info({ configuradoKeys, recibidoKeys })
    if (configuradoKeys.length !== recibidoKeys.length) return false
    if (!configuradoKeys.every((k) => recibidoKeys.includes(k))) return false

    // Validar que los tipos coincidan
    for (const key of configuradoKeys) {
      if (typeof bodyConfigurado[key] !== typeof bodyRecibido[key]) {
        return false
      }
    }

    return true
  }
}
