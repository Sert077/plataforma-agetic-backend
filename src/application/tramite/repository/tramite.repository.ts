import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { CatalogoTramite } from '../entity/catalogo-tramite.entity'
import { Tramite } from '../entity/tramite.entity'
import {
  TramiteCertificacionEstado,
  TramiteCertificacionTipo,
  TramiteEstado,
} from '../constants'
import { Entidad } from '@/application/entidad/entity/entidad.entity'
import { TramiteCertificacion } from '../entity/tramite-certificacion.entity'
import { HabilitadosPortalQueryDto, PaginacionBusquedaPortalDto } from '../dto'
import { Flujo } from '@/application/flujo/entity/flujo.entity'
import { FlujoEstado } from '@/application/flujo/constant'
import { CatalogoTramiteCategoria } from '../entity/catalogo-tramites-categorias.entity'
import {
  ActualizarTramiteDto,
  CrearTramiteDto,
  TramiteDto,
} from '../dto/tramite.dto'

@Injectable()
export class TramiteRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorIdYEntidad(
    id: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'tramite.esHomologado',
        'tramite.idCatalogoTramite',
        'tramite.idEntidad',
        'tramite.estado',
      ])
      .where({ id })
      .andWhere('tramite.idEntidad = :idEntidad', { idEntidad })
      .getOne()
  }

  async crear(
    tramiteDto: CrearTramiteDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const resultado = await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .save(
        new Tramite({
          nombre: tramiteDto.nombre,
          descripcion: tramiteDto.descripcion,
          sigla: tramiteDto.sigla,
          idCatalogoTramite: tramiteDto.idCatalogoTramite,
          idEntidad: tramiteDto.idEntidad,
          usuarioCreacion: usuarioAuditoria,
        })
      )
    return { id: resultado.id }
  }

  async insertar(
    tramitesDto: TramiteDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const resultado = await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .insert(
        tramitesDto.map((tramiteDto) => {
          return new Tramite({
            nombre: tramiteDto.nombre,
            descripcion: tramiteDto.descripcion,
            idCatalogoTramite: tramiteDto.idCatalogoTramite,
            idEntidad: tramiteDto.idEntidad,
            usuarioCreacion: usuarioAuditoria,
          })
        })
      )
    const ids = resultado.identifiers.map((item) => item.id)
    return { ids: ids }
  }

  async buscarPorIdEntidad(idEntidad: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'tramite.esHomologado',
        'tramite.idCatalogoTramite',
        'tramite.idEntidad',
        'tramite.estado',
      ])
      .where('tramite.idEntidad = :idEntidad', {
        idEntidad,
      })
      .getMany()
  }

  async buscarPorIdsTramite(
    idsTramites: number[],
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'tramite.esHomologado',
        'tramite.idCatalogoTramite',
        'tramite.idEntidad',
        'tramite.estado',
      ])
      .where('tramite.idTramite in (:...idsTramites)', {
        idsTramites,
      })
      .getMany()
  }

  async buscarPorIds(ids: string[], transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'tramite.esHomologado',
        'tramite.idCatalogoTramite',
        'tramite.idEntidad',
        'tramite.estado',
      ])
      .where('tramite.id in (:...ids)', { ids })
      .getMany()
  }

  async actualizar(
    id: string,
    tramiteDto: ActualizarTramiteDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .update({ id }, { ...tramiteDto, usuarioModificacion: usuarioAuditoria })
    return
  }

  async listar(
    filtroTramiteDto: PaginacionQueryDto,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const { limite, orden, saltar, sentido, filtro } = filtroTramiteDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .leftJoinAndMapOne(
        'tramite.catalogo',
        CatalogoTramite,
        'catalogo',
        'tramite.idCatalogoTramite = catalogo.id and tramite.estado != :estado',
        {
          estado: TramiteEstado.BORRADO,
        }
      )
      .where('tramite.idEntidad = :idEntidad', { idEntidad })
      .select([
        'tramite.estado',
        'tramite.id',
        'tramite.descripcion',
        'tramite.nombre',
        'tramite.sigla',
        'tramite.esHomologado',
        'tramite.fechaCreacion',
        'tramite.metadata',
        'catalogo.id',
        'catalogo.nombre',
      ])
      .andWhere('tramite.estado != :estado', { estado: TramiteEstado.BORRADO })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.addOrderBy('tramite.nombre', sentido)
        break
      case 'descripcion':
        query.addOrderBy('tramite.descripcion', sentido)
        break
      default:
        query.addOrderBy('tramite.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('tramite.nombre ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('tramite.descripcion ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async listarSimple(idEntidad: string, transaccion?: EntityManager) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .leftJoinAndMapOne(
        'tramite.catalogo',
        CatalogoTramite,
        'catalogo',
        'tramite.idCatalogoTramite = catalogo.id and tramite.estado != :estado',
        { estado: TramiteEstado.BORRADO }
      )
      .where('tramite.idEntidad = :idEntidad', { idEntidad })
      .select([
        'tramite.estado',
        'tramite.id',
        'tramite.descripcion',
        'tramite.nombre',
        'tramite.sigla',
        'tramite.esHomologado',
        'catalogo.id',
        'catalogo.nombre',
        'catalogo.slugTramite',
      ])
      .andWhere('tramite.estado != :estado', { estado: TramiteEstado.BORRADO }) // Excluimos los borrados
    return await query.getMany()
  }

  async listarPublicados(transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.sigla',
        'tramite.esHomologado',
      ])
      .where('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
      .getMany()
  }

  async listarPublicadosPorEntidades(
    idsEntidades: string[],
    transaccion?: EntityManager
  ) {
    if ((idsEntidades.length ?? 0) === 0) {
      return []
    }
    return await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.sigla',
        'tramite.esHomologado',
      ])
      .where('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
      .andWhere('tramite.idEntidad in (:...idsEntidades)', { idsEntidades })
      .getMany()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'tramite.esHomologado',
        'tramite.idCatalogoTramite',
        'tramite.idEntidad',
        'tramite.metadata',
        'tramite.estado',
      ])
      .where('tramite.id = :id', { id })
      .getOne()
  }

  buscarTramite(queryParam: PaginacionBusquedaPortalDto) {
    const { q } = queryParam
    const query = this.dataSource
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .leftJoinAndSelect(
        'tramite.flujos',
        'flujo',
        'flujo.idTramite = tramite.id'
      )
      .innerJoinAndSelect('tramite.entidad', 'entidad')
      .innerJoinAndSelect('tramite.catalogoTramite', 'catalogoTramite')
      .select([
        'tramite.id',
        'tramite.nombre',
        'tramite.descripcion',
        'tramite.sigla',
        'flujo.id',
      ])
      .where('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
      .andWhere('flujo.estado = :flujoEstado', {
        flujoEstado: FlujoEstado.PUBLICADO,
      })
      .andWhere('flujo.id IS NOT NULL')

    if (q) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere(
            "tramite.nombre @@ to_tsquery('spanish', :filtro || ':*')",
            {
              filtro: q,
            }
          )
          qb.orWhere('tramite.nombre ILIKE :filtro2', {
            filtro2: `%${q}%`,
          })
        })
      )
    }
    return query.getMany()
  }

  async obtenerCategoriasPorCatalogoTramite(
    idCatalogoTramite: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(CatalogoTramiteCategoria)
      .createQueryBuilder('catalogo_tramite_categoria')
      .leftJoinAndSelect(
        'catalogo_tramite_categoria.catalogoCategoria',
        'catalogoCategoria'
      )
      .select([
        'catalogo_tramite_categoria.id',
        'catalogoCategoria.nombre',
        'catalogoCategoria.icono',
      ])
      .where(
        'catalogo_tramite_categoria.idCatalogoTramite = :idCatalogoTramite',
        { idCatalogoTramite }
      )
      .getMany()
  }

  async listarDestacados() {
    const query = this.dataSource
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('tramite.catalogoTramite', 'catalogoTramite')
      .leftJoin(
        Entidad,
        'entidadOrigen',
        'entidadOrigen.idEntidadGobBo = catalogoTramite.idEntidad'
      )
      .leftJoin(Flujo, 'flujo', 'flujo.idTramite = tramite.id')
      .innerJoin(
        TramiteCertificacion,
        'tramiteCertificacion',
        'tramiteCertificacion.idTramite = tramite.id AND tramiteCertificacion.estado = :estadoCertificacion AND tramiteCertificacion.tipo = :tipoTC',
        {
          estadoCertificacion: TramiteCertificacionEstado.FINALIZADO,
          tipoTC: TramiteCertificacionTipo.PRODUCCION,
        }
      )
      .select([
        'tramite.id AS "id"',
        'tramite.nombre AS "nombre"',
        'tramite.descripcion AS "descripcion"',
        'tramite.sigla AS "sigla"',
        'catalogoTramite.id AS "catalogoTramiteId"',
        'catalogoTramite.nombre AS "catalogoTramiteNombre"',
        'catalogoTramite.descripcion AS "catalogoTramiteDescripcion"',
        'catalogoTramite.slugTramite AS "catalogoTramiteSlug"',
        'entidadOrigen.nombre AS "entidadOrigenNombre"',
        'entidadOrigen.sigla AS "entidadOrigenSigla"',
        'entidadOrigen.idEntidadGobBo AS "entidadOrigenIdGobbo"',
        'COUNT(tramiteCertificacion.id) AS "cantidadCertificaciones"',
        'flujo.id AS "idFlujo"',
      ])
      .where('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
      .andWhere('flujo.id IS NOT NULL')
      .andWhere('flujo.rectificacion = :rectificacion', {
        rectificacion: false, // Solo tramites tipo normal
      })
      .andWhere('flujo.estado = :flujoEstado', {
        flujoEstado: FlujoEstado.PUBLICADO,
      })
      .groupBy('tramite.id')
      .addGroupBy('tramite.nombre')
      .addGroupBy('tramite.descripcion')
      .addGroupBy('tramite.sigla')
      .addGroupBy('catalogoTramite.id')
      .addGroupBy('catalogoTramite.nombre')
      .addGroupBy('catalogoTramite.descripcion')
      .addGroupBy('catalogoTramite.slugTramite')
      .addGroupBy('entidadOrigen.nombre')
      .addGroupBy('entidadOrigen.sigla')
      .addGroupBy('entidadOrigen.idEntidadGobBo')
      .orderBy('"cantidadCertificaciones"', 'DESC')
      .addGroupBy('flujo.id')
      .limit(6)
    return await query.getRawMany()
  }

  async listarHabilitados(paginacionQueryDto: HabilitadosPortalQueryDto) {
    const { limite, saltar, idEntidad, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .leftJoinAndSelect('tramite.catalogoTramite', 'catalogoTramite')
      .leftJoin(
        Entidad,
        'entidadOrigen',
        'entidadOrigen.idEntidadGobBo = catalogoTramite.idEntidad'
      )
      .leftJoin(
        TramiteCertificacion,
        'tramiteCertificacion',
        'tramiteCertificacion.idTramite = tramite.id AND tramiteCertificacion.estado = :estadoCertificacion AND tramiteCertificacion.tipo = :tipoTC',
        {
          estadoCertificacion: TramiteCertificacionEstado.FINALIZADO,
          tipoTC: TramiteCertificacionTipo.PRODUCCION,
        }
      )
      .leftJoin(Flujo, 'flujo', 'flujo.idTramite = tramite.id')
      .select([
        'tramite.id AS "id"',
        'tramite.nombre AS "nombre"',
        'tramite.descripcion AS "descripcion"',
        'tramite.sigla AS "sigla"',
        'catalogoTramite.id AS "catalogoTramiteId"',
        'catalogoTramite.nombre AS "catalogoTramiteNombre"',
        'catalogoTramite.descripcion AS "catalogoTramiteDescripcion"',
        'catalogoTramite.slugTramite AS "catalogoTramiteSlug"',
        'entidadOrigen.nombre AS "entidadOrigenNombre"',
        'entidadOrigen.sigla AS "entidadOrigenSigla"',
        'entidadOrigen.idEntidadGobBo AS "entidadOrigenIdGobbo"',
        'COUNT(tramiteCertificacion.id) AS "cantidadCertificaciones"',
        'flujo.id AS "idFlujo"',
        'flujo.rectificacion AS "rectificacion"',
      ])
      .where('tramite.estado = :estado AND flujo.estado = :estado', {
        estado: TramiteEstado.PUBLICADO,
      })
      .andWhere('flujo.id IS NOT NULL')
      .andWhere('flujo.rectificacion = :rectificacion', {
        rectificacion: false, // Solo tramites tipo normal
      })
      .groupBy('tramite.id')
      .addGroupBy('tramite.nombre')
      .addGroupBy('tramite.descripcion')
      .addGroupBy('tramite.sigla')
      .addGroupBy('catalogoTramite.id')
      .addGroupBy('catalogoTramite.nombre')
      .addGroupBy('catalogoTramite.descripcion')
      .addGroupBy('catalogoTramite.slugTramite')
      .addGroupBy('entidadOrigen.nombre')
      .addGroupBy('entidadOrigen.sigla')
      .addGroupBy('entidadOrigen.idEntidadGobBo')
      .addGroupBy('flujo.id')
      .offset(saltar)
      .limit(limite)

    if (idEntidad) {
      query.andWhere('entidadOrigen.id = :idEntidad', { idEntidad })
    }
    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('tramite.nombre ILIKE :filtroTramite', {
            filtroTramite: `%${filtro}%`,
          })
          qb.orWhere('entidadOrigen.nombre ILIKE :filtroEntidad', {
            filtroEntidad: `%${filtro}%`,
          })
        })
      )
    }

    return await Promise.all([query.getRawMany(), query.getCount()])
  }
  async totalTramitesPublicados() {
    const query = this.dataSource
      .getRepository(Tramite)
      .createQueryBuilder('tramite')
      .where('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
    return await query.getCount()
  }
}
