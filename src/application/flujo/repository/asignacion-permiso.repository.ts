import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { AsignacionPermisoEstado, UsuarioAsignadoEstado } from '../constant'
import {
  ActualizarAsignacionPermisoDto,
  CrearAsignacionPermisoDto,
} from '../dto/asignacion-permiso.dto'
import { AsignacionPermiso } from '../entity/asignacion-permiso.entity'

@Injectable()
export class AsignacionPermisoRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder('asignacionPermiso')
      .select([
        'asignacionPermiso.id',
        'asignacionPermiso.tipo',
        'asignacionPermiso.idGrupo',
        'asignacionPermiso.idNodo',
      ])
      .where({ id })
      .getOne()
  }

  async buscarConfiguracionPorIdNodo(
    idNodo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder('asignacionPermiso')
      .leftJoinAndSelect('asignacionPermiso.grupo', 'grupo')
      .leftJoinAndSelect(
        'asignacionPermiso.usuariosAsignados',
        'usuariosAsignados',
        'usuariosAsignados.estado = :estado',
        {
          estado: UsuarioAsignadoEstado.ACTIV0,
        }
      )
      .leftJoinAndSelect('usuariosAsignados.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'asignacionPermiso.id',
        'asignacionPermiso.tipo',
        'asignacionPermiso.permisos',
        'grupo.id',
        'grupo.nombre',
        'grupo.esSolicitante',
        'asignacionPermiso.idNodo',
        'usuariosAsignados.id',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where('asignacionPermiso.idNodo = :idNodo', { idNodo })
      .andWhere('asignacionPermiso.estado = :estado', {
        estado: AsignacionPermisoEstado.ACTIV0,
      })
      .getMany()
  }

  async obtenerPermisosGrupoPorIdNodo(
    idNodo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder('asignacionPermiso')
      .leftJoinAndSelect('asignacionPermiso.grupo', 'grupo')
      .select([
        'asignacionPermiso.id',
        'asignacionPermiso.tipo',
        'asignacionPermiso.permisos',
        'asignacionPermiso.idNodo',
        'grupo.id',
        'grupo.nombre',
        'grupo.esSolicitante',
      ])
      .where('asignacionPermiso.idNodo = :idNodo', { idNodo })
      .andWhere('asignacionPermiso.estado = :estado', {
        estado: AsignacionPermisoEstado.ACTIV0,
      })
      .getOne()
  }

  async obtenerUnoPorIdNodo(idNodo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder('asignacionPermiso')
      .leftJoinAndSelect('asignacionPermiso.grupo', 'grupo')
      .leftJoinAndSelect(
        'asignacionPermiso.usuariosAsignados',
        'usuariosAsignados',
        'usuariosAsignados.estado = :estado',
        {
          estado: UsuarioAsignadoEstado.ACTIV0,
        }
      )
      .leftJoinAndSelect('usuariosAsignados.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'asignacionPermiso.id',
        'asignacionPermiso.tipo',
        'asignacionPermiso.permisos',
        'grupo.id',
        'grupo.nombre',
        'grupo.esSolicitante',
        'asignacionPermiso.idNodo',
        'usuariosAsignados.id',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where('asignacionPermiso.idNodo = :idNodo', { idNodo })
      .andWhere('asignacionPermiso.estado = :estado', {
        estado: AsignacionPermisoEstado.ACTIV0,
      })
      .getOne()
  }

  async obtenerPorIdNodo(idNodo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder('asignacionPermiso')
      .select([
        'asignacionPermiso.id',
        'asignacionPermiso.tipo',
        'asignacionPermiso.permisos',
        'asignacionPermiso.idNodo',
        'asignacionPermiso.idGrupo',
      ])
      .where('asignacionPermiso.idNodo = :idNodo', { idNodo })
      .andWhere('asignacionPermiso.estado = :estado', {
        estado: AsignacionPermisoEstado.ACTIV0,
      })
      .getOne()
  }

  async obtenerAsignacionesPorIdNodo(
    idNodo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder('asignacionPermiso')
      .select([
        'asignacionPermiso.id',
        'asignacionPermiso.tipo',
        'asignacionPermiso.estado',
      ])
      .where('asignacionPermiso.idNodo = :idNodo', { idNodo })
      .getMany()
  }

  async crear(
    permisoDto: CrearAsignacionPermisoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .save(
        new AsignacionPermiso({
          ...permisoDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async actualizar(
    id: string,
    permisoDto: ActualizarAsignacionPermisoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .update({ id }, { ...permisoDto, usuarioModificacion: usuarioAuditoria })
    return
  }

  async activar(
    id: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .update(
        { id },
        {
          estado: AsignacionPermisoEstado.ACTIV0,
          usuarioModificacion: usuarioAuditoria,
        }
      )
  }

  async inactivar(
    id: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .update(
        { id },
        {
          estado: AsignacionPermisoEstado.INACTIV0,
          usuarioModificacion: usuarioAuditoria,
        }
      )
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async obtenerAsignacionesAcitvosPorIdNodo(
    idNodo: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder('asignacionPermiso')
      .select([
        'asignacionPermiso.id',
        'asignacionPermiso.tipo',
        'asignacionPermiso.estado',
        'asignacionPermiso.permisos',
      ])
      .where('asignacionPermiso.idNodo = :idNodo', { idNodo })
      .andWhere('asignacionPermiso.estado = :estadoAsignacion', {
        estadoAsignacion: AsignacionPermisoEstado.ACTIV0,
      })
      .getMany()
  }

  async inactivarPorIdNodo(
    idNodo: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(AsignacionPermiso)
      .createQueryBuilder()
      .update(AsignacionPermiso)
      .set({
        estado: AsignacionPermisoEstado.INACTIV0,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idNodo = :idNodo', { idNodo })
      .execute()
  }
}
