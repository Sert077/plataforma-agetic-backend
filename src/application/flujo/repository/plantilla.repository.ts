import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { PlantillaEstado } from '../constant'
import {
  ActualizarPlantillaDto,
  FiltroPlantillaDto,
  PlantillaDto,
} from '../dto/plantilla.dto'
import { Plantilla } from '../entity/plantilla.entity'

@Injectable()
export class PlantillaRepository {
  constructor(private dataSource: DataSource) {}

  async listarPorIdEntidad(
    idEntidad: string,
    paginacionQueryDto: FiltroPlantillaDto
  ) {
    const { limite, saltar, filtro, orden, tipo } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Plantilla)
      .createQueryBuilder('plantilla')
      .leftJoinAndSelect('plantilla.nodo', 'nodo')
      .select(['plantilla.id', 'plantilla.nombre', 'plantilla.fechaCreacion'])
      .where('nodo.tipo = :tipo', { tipo })
      .andWhere('plantilla.idEntidad = :idEntidad', { idEntidad })
      .andWhere('plantilla.estado = :estado', {
        estado: PlantillaEstado.ACTIVE,
      })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      default:
        query.addOrderBy('plantilla.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('plantilla.nombre ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Plantilla)
      .createQueryBuilder('plantilla')
      .leftJoinAndSelect('plantilla.nodo', 'nodo')
      .select([
        'plantilla.id',
        'plantilla.idEntidad',
        'nodo.id',
        'nodo.nombre',
        'nodo.tipo',
        'nodo.configuracion',
      ])
      .where({ id })
      .getOne()
  }

  async buscarPorIdNodo(idNodo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Plantilla)
      .createQueryBuilder('plantilla')
      .where({ idNodo: idNodo })
      .getOne()
  }

  async crear(
    plantilla: PlantillaDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Plantilla)
      .save(new Plantilla({ ...plantilla, usuarioCreacion: usuarioAuditoria }))
  }

  async actualizar(
    id: string,
    plantillaDto: ActualizarPlantillaDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const plantilla = new Plantilla({
      ...plantillaDto,
      usuarioModificacion: usuarioAuditoria,
    })
    return await (transaccion ?? this.dataSource)
      .getRepository(Plantilla)
      .update(id, plantilla)
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
