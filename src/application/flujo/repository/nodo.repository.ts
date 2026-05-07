import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { Nodo } from '../entity/nodo.entity'
import { NodoDto } from '../dto/nodo.dto'
import { ConexionEstado, NodoEstado, NodoTipo } from '../constant'

@Injectable()
export class NodoRepository {
  constructor(private dataSource: DataSource) {}

  async listar(idFlujo: string, transaccion?: EntityManager) {
    const query = await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .leftJoinAndSelect(
        'nodo.conexiones',
        'conexiones',
        'conexiones.estado = :estadoC',
        {
          estadoC: ConexionEstado.ACTIVE,
        }
      )
      .select([
        'nodo.id',
        'nodo.posicion',
        'nodo.tipo',
        'nodo.estado',
        'nodo.nombre',
        'conexiones.id',
        'conexiones.destino',
        'conexiones.tipo',
        'conexiones.estado',
        'conexiones.metadata',
        'conexiones.idNodo',
      ])
      .where('nodo.idFlujo = :idFlujo', { idFlujo })
      .andWhere('nodo.estado = :estadoN', { estadoN: NodoEstado.ACTIVE })
    return query.getMany()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .select([
        'nodo.id',
        'nodo.posicion',
        'nodo.nombre',
        'nodo.descripcion',
        'nodo.codigo',
        'nodo.tipo',
        'nodo.configuracion',
        'nodo.idRecurso',
        'nodo.idFlujo',
        'nodo.camino',
      ])
      .where({ id: id })
      .getOne()
  }

  async obtenerNodoValidadoEntidad(
    idNodo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .leftJoinAndSelect('nodo.flujo', 'flujo')
      .leftJoinAndSelect('flujo.tramite', 'tramite')
      .leftJoinAndSelect('tramite.entidad', 'entidad')
      .where('nodo.id = :idNodo', { idNodo })
      .andWhere('entidad.id = :idEntidad', { idEntidad })
      .select([
        'nodo.id',
        'nodo.posicion',
        'nodo.nombre',
        'nodo.descripcion',
        'nodo.tipo',
        'nodo.codigo',
        'nodo.configuracion',
        'nodo.idRecurso',
        'nodo.idFlujo',
      ])
      .getOne()
  }

  async buscarPorIdFlujo(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .leftJoin('nodo.asignacionesPermisos', 'asignacionesPermisos')
      .select([
        'nodo.id',
        'nodo.posicion',
        'nodo.tipo',
        'nodo.estado',
        'nodo.codigo',
        'nodo.idFlujo',
        'nodo.idRecurso',
        'nodo.nombre',
        'nodo.configuracion',
        'nodo.camino',
        'asignacionesPermisos.estado',
        'asignacionesPermisos.idGrupo',
        'asignacionesPermisos.idNodo',
        'asignacionesPermisos.permisos',
      ])
      .where({ idFlujo: id })
      .andWhere('nodo.estado != :estado', { estado: NodoEstado.INACTIVE })
      .getMany()
  }

  async crear(
    nodoDto: NodoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .save(new Nodo({ ...nodoDto, usuarioCreacion: usuarioAuditoria }))
  }

  async actualizar(
    id: string,
    nodoDto: any,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodo = new Nodo({ ...nodoDto, usuarioModificacion: usuarioAuditoria })
    await (transaccion ?? this.dataSource).getRepository(Nodo).update(id, nodo)
    return
  }

  async actualizarIds(
    ids: string[],
    nodoDto: any,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const nodo = new Nodo({ ...nodoDto, usuarioModificacion: usuarioAuditoria })

    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .update(ids, nodo)
  }

  async existeNodoTipo(
    idFlujo: string,
    tipo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .where({ idFlujo: idFlujo })
      .andWhere('nodo.tipo = :tipo', { tipo })
      .andWhere('nodo.estado = :estado', { estado: NodoEstado.ACTIVE })
      .getExists()
  }

  async buscarPorCodigo(codigo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .select([
        'nodo.id',
        'nodo.posicion',
        'nodo.nombre',
        'nodo.descripcion',
        'nodo.codigo',
        'nodo.tipo',
        'nodo.configuracion',
        'nodo.idRecurso',
        'nodo.idFlujo',
      ])
      .where({ codigo: codigo })
      .getOne()
  }

  async obtenerNodoFlujo(idNodo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .leftJoinAndSelect('nodo.conexiones', 'conexiones')
      .leftJoinAndSelect('nodo.asignacionesPermisos', 'asignacionesPermisos')
      .leftJoinAndSelect('conexiones.nodo', 'nodoSiguiente')
      .leftJoinAndSelect(
        'nodoSiguiente.asignacionesPermisos',
        'asignacionesPermisosSiguiente'
      )
      .select([
        'nodo.id',
        'nodo.posicion',
        'nodo.nombre',
        'nodo.descripcion',
        'nodo.codigo',
        'nodo.tipo',
        'nodo.configuracion',
        'nodo.idRecurso',
        'nodo.idFlujo',
        'conexiones.id',
        'conexiones.destino',
        'conexiones.idNodo',
        'asignacionesPermisos.id',
        'asignacionesPermisos.idGrupo',
        'asignacionesPermisosSiguiente.id',
        'asignacionesPermisosSiguiente.idGrupo',
      ])
      .where({ id: idNodo })
      .getOne()
  }

  async ObtenerNodoInicio(idFlujo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Nodo)
      .createQueryBuilder('nodo')
      .select([
        'nodo.id',
        'nodo.estado',
        'nodo.nombre',
        'nodo.tipo',
        'nodo.idFlujo',
      ])
      .where({ idFlujo: idFlujo })
      .andWhere('nodo.tipo = :tipo', { tipo: NodoTipo.INICIO })
      .andWhere('nodo.estado = :estado', { estado: NodoEstado.ACTIVE })
      .getOne()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
