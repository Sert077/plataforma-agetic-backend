import { Injectable } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { EntityManager } from 'typeorm/entity-manager/EntityManager'
import { TramiteEntidad } from '../entity/tramite-entidad.entity'
import { TramiteEntidadEstado } from '../constants'

@Injectable()
export class TramiteEntidadRepository {
  constructor(private dataSource: DataSource) {}

  async crear(tramiteEntidad: TramiteEntidad, transaccion?: EntityManager) {
    const asignacion = await (transaccion ?? this.dataSource)
      .getRepository(TramiteEntidad)
      .save(tramiteEntidad)
    return { id: asignacion.id }
  }

  async crearMultiple(
    tramiteEntidades: TramiteEntidad[],
    transaccion?: EntityManager
  ) {
    const asignaciones = await (transaccion ?? this.dataSource)
      .getRepository(TramiteEntidad)
      .save(tramiteEntidades)
    return asignaciones.map((asignacion) => ({ id: asignacion.id }))
  }

  async actualizar(
    idTramiteEntidad: string,
    tramiteEntidad: Partial<TramiteEntidad>,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteEntidad)
      .update(idTramiteEntidad, tramiteEntidad)
  }

  async obtenerPorId(idTramiteEntidad: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteEntidad)
      .createQueryBuilder('tramiteEntidad')
      .where({ id: idTramiteEntidad })
      .getOne()
  }

  async obtenerPorIdTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteEntidad)
      .createQueryBuilder('tramiteEntidad')
      .where({ idTramiteCertificacion })
      .andWhere({ estado: TramiteEntidadEstado.ACTIVO })
      .getMany()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
