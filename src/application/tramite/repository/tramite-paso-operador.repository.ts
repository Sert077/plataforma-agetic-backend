import { DataSource, EntityManager } from 'typeorm'
import {
  ActualizarEstadoTramitePasoOperador,
  ActualizarTramitePasoOperadorDto,
  CrearTramitePasoOperadorDto,
} from '../dto'
import { TramitePasoOperador } from '../entity/tramite-paso-operador.entity'
import { TramitePasoOperadorEstado } from '../constants'
import { Injectable } from '@nestjs/common'

@Injectable()
export class TramitePasoOperadorRepository {
  constructor(private readonly dataSource: DataSource) {}

  async crear(
    crearTramitePasoOperadorDto: CrearTramitePasoOperadorDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePasoOperador)
      .save(
        new TramitePasoOperador({
          ...crearTramitePasoOperadorDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async actualizar(
    id: string,
    actualizarEstadoTramitePasoOperador:
      | ActualizarEstadoTramitePasoOperador
      | ActualizarTramitePasoOperadorDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePasoOperador)
      .update(id, {
        ...actualizarEstadoTramitePasoOperador,
        usuarioModificacion: usuarioAuditoria,
      })
  }

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePasoOperador)
      .createQueryBuilder('tramitePasoOperador')
      .select([
        'tramitePasoOperador.id',
        'tramitePasoOperador.idTramitePaso',
        'tramitePasoOperador.idUsuarioRol',
        'tramitePasoOperador.observacion',
      ])
      .where('tramitePasoOperador.id = :id', { id })
      .getOne()
  }

  async obtenerPorIdUsuarioRolActivo(
    idUsuarioRol: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePasoOperador)
      .createQueryBuilder('tramitePasoOperador')
      .select([
        'tramitePasoOperador.id',
        'tramitePasoOperador.idTramitePaso',
        'tramitePasoOperador.idUsuarioRol',
        'tramitePasoOperador.observacion',
        'tramitePasoOperador.estado',
      ])
      .where('tramitePasoOperador.idUsuarioRol = :idUsuarioRol', {
        idUsuarioRol,
      })
      .andWhere('tramitePasoOperador.estado = :estado', {
        estado: TramitePasoOperadorEstado.ACTIVO,
      })
      .getOne()
  }

  async obtenerTodo(transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePasoOperador)
      .createQueryBuilder('tramitePasoOperador')
      .select([
        'tramitePasoOperador.id',
        'tramitePasoOperador.idTramitePaso',
        'tramitePasoOperadoridUsuarioRol',
        'tramitePasoOperador.observacion',
      ])
      .where('tramitePasoOperador.estado = :id', {
        estado: TramitePasoOperadorEstado.ACTIVO,
      })
      .getManyAndCount()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
