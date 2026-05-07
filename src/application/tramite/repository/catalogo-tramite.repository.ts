import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { CatalogoTramite } from '../entity/catalogo-tramite.entity'
import { CatalogoTramiteDto } from '../dto'
import { Tramite } from '../entity/tramite.entity'
import { TramiteEstado } from '../constants'
import { TramiteCategoriasSincro } from '../interfaces/TramiteCategoriaSincro'

@Injectable()
export class CatalogoTramiteRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .createQueryBuilder('catalogo-tramite')
      .select([
        'catalogo-tramite.id',
        'catalogo-tramite.nombre',
        'catalogo-tramite.sigla',
        'catalogo-tramite.descripcion',
        'catalogo-tramite.idTramite',
        'catalogo-tramite.idEntidad',
        'catalogo-tramite.slugTramite',
        'catalogo-tramite.estado',
      ])
      .where({ id })
      .getOne()
  }

  async crear(
    tramiteDto: CatalogoTramiteDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const resultado = await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .save(
        new CatalogoTramite({
          ...tramiteDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
    return { id: resultado.id }
  }

  async save(
    tramitesDto: CatalogoTramiteDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const repository = (transaccion ?? this.dataSource).getRepository(
      CatalogoTramite
    )
    const res = await repository.save(
      tramitesDto.map((tramiteDto) => {
        return new CatalogoTramite({
          ...tramiteDto,
          usuarioCreacion: usuarioAuditoria,
        })
      })
    )

    const respuestaRegistrosInsertados = <TramiteCategoriasSincro[]>res.map(
      (regis) => {
        return {
          id_tramite: regis.id,
          categorias: regis.categorias,
        }
      }
    )

    return respuestaRegistrosInsertados
  }

  async insertar(
    tramitesDto: CatalogoTramiteDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const res = await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .insert(
        tramitesDto.map((tramiteDto) => {
          return new CatalogoTramite({
            ...tramiteDto,
            usuarioCreacion: usuarioAuditoria,
          })
        })
      )
    const ids = res.identifiers.map((item) => item.id)
    return { ids: ids }
  }

  async buscarPorIdsEntidad(
    idsEntidades: number[],
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .createQueryBuilder('catalogo-tramite')
      .select(['catalogo-tramite.id', 'catalogo-tramite.idEntidad'])
      .where('catalogo-tramite.idEntidad in (:...idsEntidades)', {
        idsEntidades,
      })
      .getMany()
  }

  async buscarPorIdsTramite(
    idsTramites: number[],
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .createQueryBuilder('catalogo-tramite')
      .select(['catalogo-tramite.id', 'catalogo-tramite.idTramite'])
      .where('catalogo-tramite.idTramite in (:...idsTramites)', {
        idsTramites,
      })
      .getMany()
  }

  async buscarPorIds(ids: string[], transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .createQueryBuilder('catalogo-tramite')
      .leftJoinAndMapOne(
        'catalogo-tramite.tramite',
        Tramite,
        'tramite',
        'catalogo-tramite.id = tramite.idCatalogoTramite and tramite.estado != :estado',
        {
          estado: TramiteEstado.BORRADO,
        }
      )
      .select([
        'catalogo-tramite.id',
        'catalogo-tramite.descripcion',
        'catalogo-tramite.nombre',
        'catalogo-tramite.idTramite',
      ])
      .where('catalogo-tramite.id in (:...ids)', { ids })
      .getMany()
  }

  async actualizar(
    id: string,
    tramiteDto: Partial<CatalogoTramiteDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .update({ id }, { ...tramiteDto, usuarioModificacion: usuarioAuditoria })
    return
  }

  async listar(
    filtroTramiteDto: PaginacionQueryDto,
    idEntidad: number,
    transaccion?: EntityManager
  ) {
    const { limite, orden, saltar, sentido, filtro } = filtroTramiteDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .createQueryBuilder('catalogo_tramite')
      .leftJoinAndMapOne(
        'catalogo_tramite.tramite',
        Tramite,
        'tramite',
        'catalogo_tramite.id = tramite.idCatalogoTramite and tramite.estado != :estado',
        {
          estado: TramiteEstado.BORRADO,
        }
      )
      .where('catalogo_tramite.idEntidad = :idEntidad', { idEntidad })
      .select([
        'catalogo_tramite.id',
        'catalogo_tramite.descripcion',
        'catalogo_tramite.nombre',
        'catalogo_tramite.idTramite',
        'catalogo_tramite.idEntidad',
        'catalogo_tramite.slugTramite',
        'catalogo_tramite.sigla',
        'tramite.id',
      ])
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.addOrderBy('catalogo_tramite.nombre', sentido)
        break
      case 'sigla':
        query.addOrderBy('catalogo_tramite.sigla', sentido)
        break
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('catalogo_tramite.nombre ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('catalogo_tramite.sigla ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async listaSimple(idEntidad: number, transaccion?: EntityManager) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(CatalogoTramite)
      .createQueryBuilder('catalogo_tramite')
      .leftJoinAndMapOne(
        'catalogo_tramite.tramite',
        Tramite,
        'tramite',
        'catalogo_tramite.id = tramite.idCatalogoTramite and tramite.estado != :estado',
        {
          estado: TramiteEstado.BORRADO,
        }
      )
      .where('catalogo_tramite.idEntidad = :idEntidad', { idEntidad })
      .select([
        'catalogo_tramite.id',
        'catalogo_tramite.descripcion',
        'catalogo_tramite.nombre',
        'catalogo_tramite.idTramite',
        'catalogo_tramite.idEntidad',
        'catalogo_tramite.slugTramite',
        'catalogo_tramite.sigla',
        'tramite.id',
      ])
    return await query.getMany()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
