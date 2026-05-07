import { Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm/entity-manager/EntityManager'
import { DataSource } from 'typeorm'
import { TramiteNotificacion } from '../entity/tramite-notificacion.entity'
import { TramiteNotificacionDto } from '../dto'

@Injectable()
export class TramiteNotificacionRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    notificacionDto: TramiteNotificacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const notificacion = await (transaccion ?? this.dataSource)
      .getRepository(TramiteNotificacion)
      .save(
        new TramiteNotificacion({
          ...notificacionDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
    return { id: notificacion.id }
  }

  async actualizar(
    id: string,
    notificacionDto: Partial<TramiteNotificacionDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .update(TramiteNotificacion)
      .set({ ...notificacionDto, usuarioCreacion: usuarioAuditoria })
      .where({ id })
      .execute()
    return
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteNotificacion)
      .createQueryBuilder('notificacion')
      .where('notificacion.id = :id', { id })
      .select([
        'notificacion.id',
        'notificacion.notificacion',
        'notificacion.urlRedireccion',
        'notificacion.idTramitePaso',
        'notificacion.tiempoEspera',
      ])
      .getOne()
  }

  async obtenerPorPaso(idTramitePaso: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteNotificacion)
      .createQueryBuilder('notificacion')
      .where('notificacion.idTramitePaso = :idTramitePaso', { idTramitePaso })
      .getOne()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
