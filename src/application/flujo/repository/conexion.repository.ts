import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { ActualizarConexionDto, CrearConexionDto } from '../dto/conexion.dto'
import { Conexion } from '../entity/conexion.entity'
import { ConexionEstado } from '../constant'

@Injectable()
export class ConexionRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Conexion)
      .createQueryBuilder('conexion')
      .leftJoinAndSelect('conexion.nodo', 'nodo')
      .select([
        'conexion.id',
        'conexion.destino',
        'conexion.tipo',
        'conexion.metadata',
        'conexion.idNodo',
        'nodo.idFlujo',
      ])
      .where({ id })
      .getOne()
  }

  async crear(
    conexionDto: CrearConexionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Conexion).save(
      new Conexion({
        ...conexionDto,
        usuarioCreacion: usuarioAuditoria,
      })
    )
  }

  async actualizar(
    id: string,
    conexionDto: ActualizarConexionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(Conexion)
      .update({ id }, { ...conexionDto, usuarioModificacion: usuarioAuditoria })
    return
  }

  async obtenerConexiones(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Conexion)
      .createQueryBuilder('conexion')
      .select([
        'conexion.id',
        'conexion.destino',
        'conexion.tipo',
        'conexion.metadata',
        'conexion.idNodo',
        'conexion.estado',
      ])
      .where('conexion.estado = :estado', {
        estado: ConexionEstado.ACTIVE,
      })
      .andWhere(
        new Brackets((qb) => {
          qb.where('conexion.idNodo = :idNodo', { idNodo: id }).orWhere(
            'conexion.destino = :destino',
            { destino: id }
          )
        })
      )
      .getMany()
  }

  async obtenerConexionesPorIds(ids: string[], transaccion?: EntityManager) {
    if (ids.length === 0) {
      return []
    }
    return await (transaccion ?? this.dataSource)
      .getRepository(Conexion)
      .createQueryBuilder('conexion')
      .select([
        'conexion.id',
        'conexion.destino',
        'conexion.tipo',
        'conexion.metadata',
        'conexion.idNodo',
      ])
      .where('conexion.estado = :estado', {
        estado: ConexionEstado.ACTIVE,
      })
      .andWhere(
        new Brackets((qb) => {
          qb.where('conexion.idNodo in (:...ids)', { ids })
        })
      )
      .getMany()
  }

  async obtenerConexionesDeUnNodo(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Conexion)
      .createQueryBuilder('conexion')
      .select([
        'conexion.id',
        'conexion.destino',
        'conexion.tipo',
        'conexion.metadata',
        'conexion.idNodo',
      ])
      .where('conexion.estado = :estado', {
        estado: ConexionEstado.ACTIVE,
      })
      .andWhere(
        new Brackets((qb) => {
          qb.where('conexion.idNodo = :idNodo', { idNodo: id })
        })
      )
      .getMany()
  }

  async obtenerConexionesDestino(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Conexion)
      .createQueryBuilder('conexion')
      .select([
        'conexion.id',
        'conexion.destino',
        'conexion.tipo',
        'conexion.metadata',
        'conexion.idNodo',
        'conexion.estado',
      ])
      .where('conexion.estado = :estado', {
        estado: ConexionEstado.ACTIVE,
      })
      .andWhere(
        new Brackets((qb) => {
          qb.where('conexion.destino = :destino', { destino: id })
        })
      )
      .getMany()
  }
}
