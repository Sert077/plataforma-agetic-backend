import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { Objeto } from '../entity'
import { EstadoObjeto } from '../constants'
import { FiltroObjetoDto, ObjetoDtoDB } from '../dtos'

@Injectable()
export class ObjetoRespository {
  constructor(private dataSource: DataSource) {}

  async buscarPorIdYEntidad(
    idObjeto: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Objeto)
      .createQueryBuilder('objeto')
      .where({ id: idObjeto })
      .andWhere('objeto.idEntidad = :idEntidad', { idEntidad })
      .select([
        'objeto.id',
        'objeto.estado',
        'objeto.nombre',
        'objeto.json',
        'objeto.descripcion',
        'objeto.idEntidad',
        'objeto.tipoComponente',
        'objeto.grupos',
      ])
      .getOne()
  }

  async crear(
    objetoDto: ObjetoDtoDB,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const objeto = await (transaccion ?? this.dataSource)
      .getRepository(Objeto)
      .save(new Objeto({ ...objetoDto, usuarioCreacion: usuarioAuditoria }))
    return { id: objeto.id }
  }

  async actualizar(
    id: string,
    objetoDto: Partial<ObjetoDtoDB>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(Objeto)
      .update({ id }, { ...objetoDto, usuarioModificacion: usuarioAuditoria })
    return
  }

  async listar(filtroObjetoDto: FiltroObjetoDto, idEntidad: string) {
    const { grupo, limite, saltar, filtro, orden, sentido, tipoComponente } =
      filtroObjetoDto
    const query = this.dataSource
      .getRepository(Objeto)
      .createQueryBuilder('objeto')
      .select([
        'objeto.id',
        'objeto.nombre',
        'objeto.json',
        'objeto.descripcion',
        'objeto.estado',
        'objeto.tipoComponente',
        'objeto.idEntidad',
        'objeto.grupos',
      ])
      .where(
        'objeto.estado = :estado and (objeto.idEntidad = :idEntidad or objeto.idEntidad is NULL)',
        {
          estado: EstadoObjeto.ACTIVO,
          idEntidad,
        }
      )
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.addOrderBy('objeto.nombre', sentido)
        break
      case 'descripcion':
        query.addOrderBy('objeto.descripcion', sentido)
        break
      case 'estado':
        query.addOrderBy('objeto.estado', sentido)
        break
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(objeto.nombre) like :filtro', {
            filtro: `%${filtro.toLowerCase()}%`,
          })
          qb.orWhere("LOWER(objeto.json->>'titulo') like :filtro", {
            filtro: `%${filtro.toLowerCase()}%`,
          })
          qb.orWhere('LOWER(objeto.descripcion) like :filtro', {
            filtro: `%${filtro.toLowerCase()}%`,
          })
        })
      )
    }
    if (tipoComponente) {
      query.andWhere('LOWER(objeto.tipoComponente) ilike :tipoComponente', {
        tipoComponente: `%${tipoComponente.toLowerCase()}%`,
      })
    }

    if (grupo) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere(':valor = ANY(objeto.grupos)', {
            valor: grupo,
          })
          qb.orWhere('objeto.grupos IS NULL')
        })
      )
    }
    return await query.getManyAndCount()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
