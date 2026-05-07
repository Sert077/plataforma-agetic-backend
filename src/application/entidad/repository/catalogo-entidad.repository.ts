import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { EntidadEstado } from '../constants'
import { CatalogoEntidadDto } from '../dtos'
import { CatalogoEntidad, Entidad } from '../entity'

@Injectable()
export class CatalogoEntidadRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoEntidad)
      .createQueryBuilder('catalogo-entidad')
      .select([
        'catalogo-entidad.id',
        'catalogo-entidad.idEntidad',
        'catalogo-entidad.sigla',
        'catalogo-entidad.denominacion',
        'catalogo-entidad.logo',
        'catalogo-entidad.codigo',
        'catalogo-entidad.estado',
      ])
      .where({ id })
      .getOne()
  }

  async buscarPorSigla(sigla: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoEntidad)
      .createQueryBuilder('catalog-entidad')
      .select(['catalog-entidad.id'])
      .where('catalog-entidad.sigla = :sigla', { sigla })
      .getOne()
  }

  async crear(
    entidadDto: CatalogoEntidadDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(CatalogoEntidad)
      .save(
        new CatalogoEntidad({
          ...entidadDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
    return { id: res.id }
  }

  async insertar(
    entidadesDto: CatalogoEntidadDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const resultado = await (transaccion ?? this.dataSource)
      .getRepository(CatalogoEntidad)
      .insert(
        entidadesDto.map((entidadDto) => {
          return new CatalogoEntidad({
            ...entidadDto,
            usuarioCreacion: usuarioAuditoria,
          })
        })
      )
    const ids = resultado.identifiers.map((item) => item.id)
    return { ids: ids }
  }

  async buscarPorIdsEntidad(
    idsEntidades: number[],
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoEntidad)
      .createQueryBuilder('catalogo-entidad')
      .select([
        'catalogo-entidad.id',
        'catalogo-entidad.idEntidad',
        'catalogo-entidad.sigla',
        'catalogo-entidad.denominacion',
        'catalogo-entidad.logo',
        'catalogo-entidad.codigo',
        'catalogo-entidad.estado',
      ])
      .where('catalogo-entidad.idEntidad in (:...idsEntidades)', {
        idsEntidades,
      })
      .getMany()
  }

  async buscarPorIds(ids: string[], transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoEntidad)
      .createQueryBuilder('catalogo-entidad')
      .leftJoinAndMapOne(
        'catalogo-entidad.entidad',
        Entidad,
        'entidad',
        'catalogo-entidad.idEntidad = entidad.idEntidadGobBo and entidad.estado != :estado',
        {
          estado: EntidadEstado.BORRADO,
        }
      )
      .where('catalogo-entidad.id in (:...ids)', { ids })
      .getMany()
  }

  async actualizar(
    id: string,
    entidadDto: Partial<CatalogoEntidadDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(CatalogoEntidad)
      .update({ id }, { ...entidadDto, usuarioModificacion: usuarioAuditoria })
    return
  }

  async listar(filtroEntidadDto: PaginacionQueryDto) {
    const { limite, orden, saltar, sentido, filtro } = filtroEntidadDto
    const query = this.dataSource
      .getRepository(CatalogoEntidad)
      .createQueryBuilder('catalogo-entidad')
      .leftJoinAndMapOne(
        'catalogo-entidad.entidad',
        Entidad,
        'entidad',
        'catalogo-entidad.idEntidad = entidad.idEntidadGobBo and entidad.estado != :estado',
        {
          estado: EntidadEstado.BORRADO,
        }
      )
      .select([
        'catalogo-entidad.id',
        'catalogo-entidad.denominacion',
        'catalogo-entidad.sigla',
        'catalogo-entidad.logo',
        'entidad.id',
      ])
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'denominacion':
        query.addOrderBy('catalogo-entidad.denominacion', sentido)
        break
      case 'sigla':
        query.addOrderBy('catalogo-entidad.sigla', sentido)
        break
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('catalogo-entidad.denominacion ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('catalogo-entidad.sigla ilike :filtro', {
            filtro: `%${filtro}%`,
          })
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
