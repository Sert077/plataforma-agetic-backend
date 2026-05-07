import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Flujo } from '../entity/flujo.entity'
import {
  ActualizarEstadoFlujoDto,
  ActualizarFlujoDto,
  FlujoDto,
} from '../dto/flujo.dto'
import { FlujoEstado, NodoEstado, NodoTipo } from '../constant'
import { FiltroFlujoDto } from '@/application/flujo/dto/flujo.dto'
import { TramiteEstado } from '@/application/tramite/constants'

@Injectable()
export class FlujoRepository {
  constructor(private dataSource: DataSource) {}

  async listar(
    filtroFlujoDto: FiltroFlujoDto,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const {
      filtro,
      limite,
      saltar,
      orden,
      sentido,
      estado,
      descripcion,
      desdeHasta,
    } = filtroFlujoDto
    const query = (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.tramite', 'tramite', 'tramite.idEntidad = :idEntidad', {
        idEntidad,
      })
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
        'flujo.fechaCreacion',
        'flujo.fechaModificacion',
        'flujo.rectificacion',
        'tramite.id',
        'tramite.nombre',
      ])
      .where('flujo.estado in (:...estados)', {
        estados: [
          FlujoEstado.INACTIVO,
          FlujoEstado.PUBLICADO,
          FlujoEstado.DESPUBLICADO,
        ],
      })
      .andWhere('tramite.idEntidad = :idEntidad', { idEntidad })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.orderBy('flujo.nombre', sentido)
        break
      case 'descripcion':
        query.orderBy('flujo.descripcion', sentido)
        break
      case 'estado':
        query.orderBy('flujo.estado', sentido)
        break
      case 'fechaModificacion':
        query.orderBy('flujo.fechaModificacion', sentido)
        break
      default:
        query.addOrderBy('flujo.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('flujo.nombre ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    if (descripcion) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('flujo.descripcion ilike :descripcion', {
            descripcion: `%${descripcion}%`,
          })
        })
      )
    }

    if (estado) {
      query.andWhere('flujo.estado in (:...estado)', {
        estado: estado,
      })
    }

    if (desdeHasta) {
      const [desdeRaw, hastaRaw] = desdeHasta.split(' ')
      const desde = `${desdeRaw} 00:00:00`
      const hasta = `${hastaRaw} 23:59:59`
      query.andWhere(
        new Brackets((qb) => {
          qb.where('flujo.fechaModificacion >= :desde', {
            desde: desde,
          }).andWhere('flujo.fechaModificacion <= :hasta', {
            hasta: hasta,
          })
        })
      )
    }

    return await query.getManyAndCount()
  }

  async buscarPorId(
    id: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.tramite', 'tramite', 'tramite.idEntidad = :idEntidad', {
        idEntidad,
      })
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
        'flujo.rectificacion',
        'tramite.id',
        'tramite.nombre',
      ])
      .where({ id: id })
      .andWhere('flujo.estado != :estado', { estado: FlujoEstado.BORRADO })
      .getOne()
  }

  async buscarPorIdTramite(
    idTramite: string,
    rectificacion: boolean,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.tramite', 'tramite')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
        'flujo.rectificacion',
        'tramite.id',
        'tramite.nombre',
        'tramite.estado',
      ])
      .where({ idTramite })
      .andWhere('flujo.estado = :estado', { estado: FlujoEstado.PUBLICADO })
      .andWhere('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
      .andWhere('flujo.rectificacion = :rectificacion', { rectificacion })
      .getOne()
  }

  async buscarFlujosPorIdTramite(
    idTramite: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.tramite', 'tramite')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
        'flujo.rectificacion',
        'tramite.id',
        'tramite.nombre',
        'tramite.estado',
      ])
      .where({ idTramite })
      .andWhere('flujo.estado = :estado', { estado: FlujoEstado.PUBLICADO })
      .andWhere('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
      .getMany()
  }

  async buscarPorNombre(nombre: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
      ])
      .where({ nombre })
      .andWhere('flujo.estado != :estado', { estado: FlujoEstado.BORRADO })
      .getOne()
  }

  async obtenerPorVersionEnteroMayor(
    idTramite: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
      ])
      .where({ idTramite })
      .andWhere('flujo.estado != :estado', { estado: FlujoEstado.BORRADO })
      .orderBy('flujo.versionEntera', 'DESC')
      .getOne()
  }

  async obtenerPorVersionDecimalMayor(
    idTramite: string,
    versionEntera: number,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
      ])
      .where({ idTramite })
      .andWhere('flujo.estado != :estado', { estado: FlujoEstado.BORRADO })
      .andWhere('flujo.versionEntera = :versionEntera', { versionEntera })
      .orderBy('flujo.versionDecimal', 'DESC')
      .getOne()
  }

  async obtenerUltimaVersion(
    idTramite: string,
    rectificacion: boolean,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
      ])
      .where({ idTramite })
      .andWhere('flujo.estado IN (:...estados)', {
        estados: [FlujoEstado.PUBLICADO, FlujoEstado.DESPUBLICADO],
      })
      .andWhere('flujo.rectificacion = :rectificacion', { rectificacion })
      .orderBy('flujo.versionEntera', 'DESC')
      .addOrderBy('flujo.versionDecimal', 'DESC')
      .getOne()
  }

  async obtenerVersionesFlujo(idTramite: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoin('flujo.tramite', 'tramite')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.idTramite',
        'flujo.estado',
        'tramite.id',
        'tramite.nombre',
      ])
      .where({ idTramite })
      .andWhere('flujo.estado in (:...estados)', {
        estados: [FlujoEstado.PUBLICADO, FlujoEstado.DESPUBLICADO],
      })
      .orderBy('flujo.versionEntera', 'DESC')
      .addOrderBy('flujo.versionDecimal', 'DESC')
      .getMany()
  }

  async crear(
    flujoDto: FlujoDto | Flujo,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Flujo).save(
      new Flujo({
        ...flujoDto,
        usuarioCreacion: usuarioAuditoria,
      })
    )
  }

  async actualizar(
    idFlujo: string,
    flujoDto: ActualizarFlujoDto | ActualizarEstadoFlujoDto | Flujo,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Flujo).update(
      idFlujo,
      new Flujo({
        ...flujoDto,
        usuarioModificacion: usuarioAuditoria,
      })
    )
  }

  async actualizarParaAuditar(
    idFlujo: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Flujo).update(
      idFlujo,
      new Flujo({
        usuarioModificacion: usuarioAuditoria,
      })
    )
  }

  runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async listarTramitesDisponiblesEnPlataforma(transaccion?: EntityManager) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .innerJoin('flujo.tramite', 'tramite')
      .select([
        'tramite.estado',
        'tramite.id',
        'tramite.descripcion',
        'tramite.nombre',
        'tramite.sigla',
        'tramite.esHomologado',
        'tramite.fechaCreacion',
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
      ])
      .where('tramite.idCatalogoTramite IS NOT NULL')
      .andWhere('tramite.estado = :estado', { estado: TramiteEstado.PUBLICADO })
      .andWhere('flujo.estado = :estadoFlujo', {
        estadoFlujo: FlujoEstado.PUBLICADO,
      })
    return await query.getManyAndCount()
  }

  async buscarPorIdFlujo(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.idTramite',
        'flujo.estado',
      ])
      .where({ id: id })
      .andWhere('flujo.estado != :estado', { estado: FlujoEstado.BORRADO })
      .getOne()
  }

  async obtenerIdNodos(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoinAndSelect('flujo.nodos', 'nodo', 'nodo.estado = :estado', {
        estado: NodoEstado.ACTIVE,
      })
      .select(['nodo.id', 'nodo.tipo'])
      .where({ id: id })
      .andWhere('flujo.estado != :estado', { estado: FlujoEstado.BORRADO })
      .getMany()
  }

  async obtenerFlujosPublicadosPorIdTramite(
    idTramite: string,
    rectificacion: boolean,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.versionEntera',
        'flujo.versionDecimal',
        'flujo.estado',
        'flujo.rectificacion',
      ])
      .where({ estado: FlujoEstado.PUBLICADO, idTramite })
      .andWhere('flujo.rectificacion = :rectificacion', { rectificacion }) // rectificacion false, para que no muestre los flujos de rectificación
      .getMany()
  }

  async listadoFlujo(id: string, transaccion?: EntityManager) {
    const query = (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.descripcion',
        'flujo.versionEntera',
        'flujo.versionDecimal',
      ])
      .where('flujo.id_tramite = :idTramite', { idTramite: id })
      .andWhere('flujo.estado = :estado', { estado: FlujoEstado.PUBLICADO })
      .addOrderBy('flujo.fechaCreacion', 'DESC')
    return await query.getManyAndCount()
  }

  async existeOperadores(idFlujo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Flujo)
      .createQueryBuilder('flujo')
      .leftJoinAndSelect('flujo.nodos', 'nodos')
      .leftJoinAndSelect('nodos.asignacionesPermisos', 'asignacionesPermisos')
      .leftJoinAndSelect('asignacionesPermisos.grupo', 'grupo')
      .select([
        'flujo.id',
        'flujo.nombre',
        'flujo.estado',
        'flujo.tipo',
        'nodos.id',
        'nodos.tipo',
        'nodos.configuracion',
        'asignacionesPermisos.id',
        'asignacionesPermisos.tipo',
        'grupo.id',
        'grupo.nombre',
        'grupo.esSolicitante',
      ])
      .where('flujo.id = :idFlujo', { idFlujo })
      .andWhere('flujo.estado IN (:...estado)', {
        estado: [FlujoEstado.INACTIVO, FlujoEstado.DESPUBLICADO],
      })
      .andWhere('nodos.tipo IN (:...tipo)', {
        tipo: [NodoTipo.FORM, NodoTipo.CERTIFICADO],
      })
      .andWhere(
        new Brackets((qb) => {
          qb.where(
            new Brackets((qb2) => {
              // Validación para tipo formulario
              qb2
                .where(`nodos.tipo = 'formulario'`)
                .andWhere(`grupo.esSolicitante IS NULL`)
            })
          ).orWhere(
            new Brackets((qb3) => {
              // Validación para tipo certificado
              qb3
                .where(`nodos.tipo = 'certificado'`)
                .andWhere(`nodos.configuracion ? 'firma'`)
                .andWhere(`nodos.configuracion -> 'firma' ? 'grupo'`)
                .andWhere(
                  `nodos.configuracion -> 'firma' ->> 'grupo' IS NOT NULL`
                )
                .andWhere(
                  `nodos.configuracion -> 'firma' ->> 'tipoFirma' = 'token'`
                )
            })
          )
        })
      )
      .getExists()
  }
}
