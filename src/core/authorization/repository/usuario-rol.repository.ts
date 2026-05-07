import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { FiltrosUsuarioDto } from '@/core/usuario/dto/filtros-usuario.dto'
import { UsuarioRolEstado } from '@/core/authorization/constant'
import { Usuario } from '@/core/usuario/entity/usuario.entity'
import { UsuarioRol } from '../entity/usuario-rol.entity'
import { Rol } from '../entity/rol.entity'
import { RolEnum } from '../rol.enum'
import { GrupoUsuarioEstado } from '@/application/flujo/constant'

@Injectable()
export class UsuarioRolRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerRolesPorUsuario(idUsuario: string, transaction?: EntityManager) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('usuarioRol.idUsuario = :idUsuario', { idUsuario })
      .getMany()
  }

  async obtenerRolesEstadoPorUsuario(
    idUsuario: string,
    estado: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where(
        'usuarioRol.idUsuario = :idUsuario and usuarioRol.estado = :estado and usuarioRol.idEntidad is not NULL',
        { idUsuario, estado }
      )
      .getMany()
  }

  async obtenerRolAdministradorPlataformaPorUsuario(
    idUsuario: string,
    estado: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where(
        'usuarioRol.idUsuario = :idUsuario and usuarioRol.estado = :estado and rol.rol = :rol',
        { idUsuario, estado, rol: RolEnum.ADMINISTRADOR_PLATAFORMA }
      )
      .getOne()
  }

  async activar(
    idUsuario: string,
    roles: Array<string>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: UsuarioRolEstado.ACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('id_rol IN(:...ids)', { ids: roles })
      .andWhere('estado != :estado', { estado: UsuarioRolEstado.DELETE })
      .execute()
  }

  async inactivar(
    idUsuario: string,
    roles: Array<string>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: UsuarioRolEstado.DELETE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('id_rol IN(:...ids)', { ids: roles })
      .andWhere('estado != :estado', { estado: UsuarioRolEstado.DELETE })
      .execute()
  }

  async actualizar(
    ids: string[],
    usuarioRoles: Partial<UsuarioRol>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        ...usuarioRoles,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id in (:...ids)', { ids })
      .execute()
  }

  async crear(
    idUsuario: string,
    roles: Array<string>,
    usuarioAuditoria: string,
    idEntidad?: string,
    transaction?: EntityManager
  ) {
    const usuarioRoles = roles.map((idRol) => {
      const usuario = new Usuario()
      usuario.id = idUsuario

      const rol = new Rol()
      rol.id = idRol

      const usuarioRol = new UsuarioRol()
      usuarioRol.usuario = usuario
      usuarioRol.rol = rol
      usuarioRol.idEntidad = idEntidad ?? undefined
      usuarioRol.usuarioCreacion = usuarioAuditoria

      return usuarioRol
    })

    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .save(usuarioRoles)
  }

  async inactivarUsuarioEntidad(
    idUsuario: string,
    usuarioAuditoria: string,
    idEntidad?: string,
    transaction?: EntityManager
  ) {
    const query = (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: UsuarioRolEstado.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('estado = :estadoActivo', {
        estadoActivo: UsuarioRolEstado.ACTIVE,
      })

    if (idEntidad) {
      query.andWhere('idEntidad = :idEntidad', { idEntidad })
    }
    return await query.execute()
  }

  async buscarUsuarioRegistrado(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const result = await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('usuarioRol.idUsuario = :idUsuario', { idUsuario })
      .andWhere('usuarioRol.estado = :estado', {
        estado: UsuarioRolEstado.ACTIVE,
      })
      .getMany()
    return result
  }

  async activarUsuarioEntidad(
    idUsuario: string,
    usuarioAuditoria: string,
    idEntidad?: string,
    transaction?: EntityManager
  ) {
    const query = (transaction ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder()
      .update(UsuarioRol)
      .set({
        estado: UsuarioRolEstado.ACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('id_usuario = :idUsuario', { idUsuario })
      .andWhere('estado = :estadoActivo', {
        estadoActivo: UsuarioRolEstado.INACTIVE,
      })
    if (idEntidad) {
      query.andWhere('idEntidad = :idEntidad', { idEntidad })
    }
    return await query.execute()
  }

  async listar(paginacionQueryDto: FiltrosUsuarioDto) {
    const { limite, saltar, filtro, orden, sentido, entidad } =
      paginacionQueryDto
    const query = this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuarioRol.entidad', 'entidad')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'usuario.id',
        'usuario.usuario',
        'usuario.correoElectronico',
        'usuario.estado',
        'usuario.ciudadaniaDigital',
        'usuarioRol',
        'rol.id',
        'rol.rol',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.fechaNacimiento',
        'persona.tipoDocumento',
        'persona.telefono',
        'persona.genero',
        'entidad.id',
        'entidad.nombre',
        'entidad.sigla',
        'persona.id',
      ])
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nroDocumento':
        query.addOrderBy('persona.nroDocumento', sentido)
        break
      case 'nombres':
        query.addOrderBy('persona.nombres', sentido)
        break
      case 'usuario':
        query.addOrderBy('usuario.usuario', sentido)
        break
      case 'rol':
        query.addOrderBy('rol.rol', sentido)
        break
      case 'estado':
        query.addOrderBy('usuario.estado', sentido)
        break
      default:
        query.addOrderBy('usuario.id', 'ASC')
    }

    if (entidad) {
      query.andWhere('usuarioRol.idEntidad IN(:...entidades)', {
        entidades: entidad,
      })
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('usuario.usuario ilike :filtro', { filtro: `%${filtro}%` })
          qb.orWhere('persona.nroDocumento ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.nombres ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.primerApellido ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.segundoApellido ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    return await query.getManyAndCount()
  }

  async obtenerPorIdUsuarioYrol(
    idUsuario: string,
    rol: RolEnum,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['usuarioRol', 'rol'])
      .where('usuario.id = :idUsuario', { idUsuario })
      .andWhere('rol.rol = :rol', { rol })
      .andWhere('usuarioRol.estado = :status', {
        status: UsuarioRolEstado.ACTIVE,
      })
      .getOne()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['usuarioRol', 'rol.rol'])
      .where('usuarioRol.id = :id', { id })
      .andWhere('usuarioRol.estado = :status', {
        status: UsuarioRolEstado.ACTIVE,
      })
      .getOne()
  }

  async obtenerPorIdUsuarioYrolYIdEntidad(
    idUsuario: string,
    rol: RolEnum,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .innerJoin('usuarioRol.entidad', 'entidad')
      .select(['usuarioRol'])
      .where('usuario.id = :idUsuario', { idUsuario })
      .andWhere('rol.rol = :rol', { rol })
      .andWhere('entidad.id = :idEntidad', { idEntidad })
      .andWhere('usuarioRol.estado = :status', {
        status: UsuarioRolEstado.ACTIVE,
      })
      .getOne()
  }

  async obtenerOperadoresPorIdGrupo(
    idGrupo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.grupoUsuario', 'grupoUsuario')
      .select([
        'usuarioRol.id',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
      ])
      .where('usuarioRol.estado = :status', { status: UsuarioRolEstado.ACTIVE })
      .andWhere('grupoUsuario.estado = :status', {
        status: GrupoUsuarioEstado.ACTIVE,
      })
      .andWhere('rol.rol = :rol', { rol: RolEnum.OPERADOR })
      .andWhere('usuarioRol.idEntidad = :idEntidad', { idEntidad })
      .andWhere('grupoUsuario.idGrupo = :idGrupo', { idGrupo })

      .getMany()
  }

  async listarPorIdUsuarioIdEntidad(
    idUsuario: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .innerJoin('usuarioRol.entidad', 'entidad')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select(['usuarioRol', 'rol.id'])
      .where('usuario.id = :idUsuario', { idUsuario })
      .andWhere('entidad.id = :idEntidad', { idEntidad })
      .getMany()
  }

  async actualizarUsuarioRol(
    idUsuarioRol: string,
    estado: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .update(idUsuarioRol, {
        estado,
        usuarioModificacion: usuarioAuditoria,
      })
  }
}
