import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { EntidadEstado } from '../constants'
import { FiltroEntidadDto } from '../dtos'
import { ActualizarEntidadDto, EntidadDto } from '../dtos'
import { Order } from '@/common/constants'
import { TramiteEstado } from '@/application/tramite/constants'
import { FlujoEstado } from '@/application/flujo/constant'
import { CatalogoEntidad, Cierre, Entidad } from '../entity'

@Injectable()
export class EntidadRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierre')
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.idEntidadGobBo',
        'cierre',
      ])
      .where({ id })
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .getOne()
  }

  async obtenerEntidadesPorIds(ids: string[], transaccion?: EntityManager) {
    if (ids.length === 0) {
      return []
    }
    return await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .where('entidad.id IN (:...ids)', { ids })
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .select(['entidad.id', 'entidad.nombre', 'entidad.sigla'])
      .getMany()
  }

  async obtenerUnidad(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.idEntidadGobBo',
      ])
      .where('entidad.id = :id', { id })
      .getOne()
  }

  async buscarPorNombre(nombre: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.idEntidadGobBo',
      ])
      .where('entidad.nombre = :nombre', { nombre })
      .getOne()
  }

  async buscarPorSigla(
    sigla: string,
    transaccion?: EntityManager,
    excepcion?: string
  ) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.idEntidadGobBo',
      ])
      .where('entidad.sigla = :sigla and entidad.estado = :estado', {
        sigla,
        estado: EntidadEstado.ACTIVO,
      })
    if (excepcion) {
      query.andWhere('entidad.id != :idEntidad', { idEntidad: excepcion })
    }
    return await query.getOne()
  }

  async crear(
    entidadDto: EntidadDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const entidad = await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .save(
        new Entidad({
          nombre: entidadDto.nombre,
          sigla: entidadDto.sigla,
          usuarioCreacion: usuarioAuditoria,
        })
      )
    return { id: entidad.id }
  }

  async insertar(
    entidadesDto: EntidadDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const respuesta = await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .insert(
        entidadesDto.map((entidadDto) => {
          return new Entidad({
            nombre: entidadDto.nombre,
            sigla: entidadDto.sigla,
            idEntidadGobBo: entidadDto.idEntidadGobBo,
            usuarioCreacion: usuarioAuditoria,
          })
        })
      )
    return { identifiers: respuesta.identifiers }
  }

  async actualizar(
    id: string,
    entidadDto: ActualizarEntidadDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource).getRepository(Entidad).update(
      { id },
      {
        ...entidadDto,
        usuarioModificacion: usuarioAuditoria,
      }
    )
    return
  }

  async actualizarMultiple(
    idsEntidad: Array<string>,
    entidadDto: ActualizarEntidadDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .update(Entidad)
      .set({
        ...entidadDto,
        usuarioModificacion: usuarioAuditoria,
      })
      .whereInIds(idsEntidad)
      .execute()
    return
  }

  async obtenerEntidadesRaices(
    filtroEntidadDto: FiltroEntidadDto,
    transaccion?: EntityManager
  ): Promise<[Entidad[], number]> {
    const { limite, orden, saltar, sentido, filtro, estado } = filtroEntidadDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierre')
      .where('cierre.idAncestro IS NULL')
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .addOrderBy('entidad.nombre', Order.ASC)
      .take(limite)
      .skip(saltar)
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.fechaCreacion',
        'entidad.idEntidadGobBo',
      ])

    switch (orden) {
      case 'nombre':
        query.orderBy('entidad.nombre', sentido)
        break
      case 'sigla':
        query.orderBy('entidad.sigla', sentido)
        break
      default:
        query.orderBy('entidad.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(entidad.nombre) LIKE LOWER(:filtro)', {
            filtro: `%${filtro.toLowerCase()}%`,
          })
          qb.orWhere('LOWER(entidad.sigla) LIKE LOWER(:filtro)', {
            filtro: `%${filtro.toLowerCase()}%`,
          })
        })
      )
    }

    if (estado) {
      query.andWhere(
        new Brackets((qb) => {
          qb.andWhere('entidad.estado = :estadoActivo', {
            estadoActivo: estado,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async listar(
    filtroEntidadDto: FiltroEntidadDto,
    ids: string[],
    transaccion?: EntityManager
  ): Promise<[Entidad[], number]> {
    const { limite, orden, saltar, sentido, filtro, estado } = filtroEntidadDto

    const query = (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .leftJoinAndMapOne(
        'entidad.cierre',
        Cierre,
        'cierre',
        'cierre.idDescendiente = entidad.id'
      )
      .leftJoinAndMapOne(
        'cierre.ancestro',
        Entidad,
        'ancestro',
        'ancestro.id = cierre.idAncestro'
      )
      .where('entidad.id IN (:...ids)', { ids })
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.fechaCreacion',
        'cierre.profundidad',
        'cierre.idAncestro',
        'ancestro.nombre',
        'ancestro.sigla',
      ])
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.orderBy('entidad.nombre', sentido)
        break
      case 'sigla':
        query.orderBy('entidad.sigla', sentido)
        break
      default:
        query.orderBy('entidad.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('LOWER(entidad.nombre) LIKE LOWER(:filtro)', {
            filtro: `%${filtro.toLowerCase()}%`,
          })
          qb.orWhere('LOWER(entidad.sigla) LIKE LOWER(:filtro)', {
            filtro: `%${filtro.toLowerCase()}%`,
          })
        })
      )
    }

    if (estado) {
      query.andWhere(
        new Brackets((qb) => {
          qb.andWhere('entidad.estado = :estadoActivo', {
            estadoActivo: estado,
          })
        })
      )
    }

    if (ids.length === 0) {
      return [[], 0]
    }
    return await query.getManyAndCount()
  }

  async listarTodos(
    ids: string[],
    transaccion?: EntityManager
  ): Promise<Entidad[]> {
    if (ids.length === 0) return []

    const query = (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .leftJoinAndMapOne(
        'entidad.cierre',
        Cierre,
        'cierre',
        'cierre.idDescendiente = entidad.id'
      )
      .leftJoinAndMapOne(
        'cierre.ancestro',
        Entidad,
        'ancestro',
        'ancestro.id = cierre.idAncestro'
      )
      .where('entidad.id IN (:...ids)', { ids })
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .select(['entidad.id', 'entidad.nombre'])

    return await query.getMany()
  }

  async obtenerEntidadesPorIdRaiz(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .leftJoinAndMapOne(
        'entidad.cierreActual',
        Cierre,
        'cierreActual',
        'cierreActual.idDescendiente = :idEntidad',
        { idEntidad }
      )
      .leftJoinAndMapOne(
        'entidad.cierre',
        Cierre,
        'cierre',
        'cierre.idRaiz = cierreActual.idRaiz'
      )
      .where('cierre.descendiente = entidad.id')
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'cierre.profundidad',
        'cierre.idAncestro',
      ])
      .getMany()
  }

  async obtenerTodasEntidadesRaices(
    transaccion?: EntityManager
  ): Promise<Entidad[]> {
    const query = (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .where('entidad.idEntidadGobBo IS NOT NULL')
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .addOrderBy('entidad.nombre', Order.ASC)
      .select(['entidad.id', 'entidad.nombre', 'entidad.sigla'])

    return await query.getMany()
  }

  async obtenerUnidadesPorEntidad(ids: string[]): Promise<Entidad[]> {
    const query = this.dataSource
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .where('entidad.id IN (:...ids)', { ids })
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .select(['entidad.id', 'entidad.nombre', 'entidad.sigla'])
    if (ids.length === 0) {
      return []
    }
    return await query.getMany()
  }

  async obtenerCatalogoEntidadGobbo(idEntidadGobbo: number) {
    const query = this.dataSource
      .getRepository(CatalogoEntidad)
      .createQueryBuilder('catalogo_entidad')
      .select([
        'catalogo_entidad.id',
        'catalogo_entidad.denominacion',
        'catalogo_entidad.logo',
      ])
      .where('catalogo_entidad.idEntidad = :idEntidadGobbo', { idEntidadGobbo })
    return await query.getOne()
  }

  async obtenerEntidadesCertificadoras() {
    const query = this.dataSource
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .innerJoinAndSelect('entidad.cierresAncestros', 'cierreAncestro')
      .innerJoinAndSelect(
        'cierreAncestro.descendiente',
        'cierreAncestroDescendiente'
      )
      .innerJoinAndSelect(
        'cierreAncestroDescendiente.tramites',
        'cierreAncestroDescendienteTramites',
        'cierreAncestroDescendienteTramites.estado = :estadoTramite',
        { estadoTramite: TramiteEstado.PUBLICADO }
      )
      .innerJoinAndSelect(
        'cierreAncestroDescendienteTramites.flujos',
        'flujos',
        'flujos.estado = :flujoEstado',
        { flujoEstado: FlujoEstado.PUBLICADO }
      )
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierre')
      .where('cierre.idAncestro IS NULL')
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.fechaCreacion',
        'entidad.idEntidadGobBo',
        'cierreAncestro.profundidad',
        'cierreAncestro.idAncestro',
        'cierreAncestroDescendiente.nombre',
        'cierreAncestroDescendiente.sigla',
        'cierreAncestroDescendiente.idEntidadGobBo',
        'cierreAncestroDescendienteTramites.nombre',
        'cierreAncestroDescendienteTramites.descripcion',
        'cierreAncestroDescendienteTramites.esHomologado',
      ])

    return await query.getMany()
  }
  async totalEntidadesCertificadoras() {
    const query = this.dataSource
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .innerJoinAndSelect('entidad.cierresAncestros', 'cierreAncestro')
      .innerJoinAndSelect(
        'cierreAncestro.descendiente',
        'cierreAncestroDescendiente'
      )
      .innerJoinAndSelect(
        'cierreAncestroDescendiente.tramites',
        'cierreAncestroDescendienteTramites',
        'cierreAncestroDescendienteTramites.estado = :estadoTramite',
        { estadoTramite: TramiteEstado.PUBLICADO }
      )
      .innerJoinAndSelect(
        'cierreAncestroDescendienteTramites.flujos',
        'flujos',
        'flujos.estado = :flujoEstado',
        { flujoEstado: FlujoEstado.PUBLICADO }
      )
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierre')
      .where('cierre.idAncestro IS NULL')
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })

    return await query.getCount()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async obtenerEntidadesPorId(
    ids: string[],
    idEntidadRaiz?: string,
    tipo?: string,
    transaccion?: EntityManager
  ) {
    const query = await (transaccion ?? this.dataSource)
      .getRepository(Entidad)
      .createQueryBuilder('entidad')
      .leftJoinAndSelect('entidad.cierresDescendientes', 'cierre')
      .select([
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'entidad.estado',
        'entidad.idEntidadGobBo',
        'cierre',
      ])
      .where('entidad.id IN (:...ids)', { ids })
      .andWhere('entidad.estado != :estado', { estado: EntidadEstado.BORRADO })

    if (idEntidadRaiz && tipo === 'entidad')
      query.orWhere(
        'cierre.profundidad > 1 AND cierre.idAncestro = :idEntidadRaiz',
        { idEntidadRaiz }
      )
    else if (idEntidadRaiz && tipo === 'unidad')
      query.andWhere(
        new Brackets((qb) =>
          qb
            .where(
              'cierre.profundidad = 1 AND cierre.idDescendiente = :idEntidadRaiz',
              { idEntidadRaiz }
            )
            .orWhere(
              'cierre.profundidad > 1 AND cierre.idAncestro = :idEntidadRaiz',
              { idEntidadRaiz }
            )
        )
      )
    return query.getMany()
  }
}
