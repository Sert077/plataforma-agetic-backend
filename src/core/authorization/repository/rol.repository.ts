import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { UsuarioRol } from '../entity/usuario-rol.entity'
import { CrearRolDto } from '../dto/crear-rol.dto'
import {
  RolEstado,
  UsuarioRolEstado,
} from '../../../core/authorization/constant'
import { Rol } from '../entity/rol.entity'
import { RolEnum } from '../rol.enum'

@Injectable()
export class RolRepository {
  constructor(private dataSource: DataSource) {}

  async listar(idSuperior: string) {
    const query = this.dataSource
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .select([
        'rol.id',
        'rol.rol',
        'rol.nombre',
        'rol.descripcion',
        'rol.estado',
      ])
      .where({ estado: RolEstado.ACTIVE })

    if (idSuperior) {
      query.where('rol.idSuperior = :idSuperior', { idSuperior })
    } else {
      query.where('rol.idSuperior IS NULL')
    }
    return await query.getMany()
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro, orden, sentido } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .select([
        'rol.id',
        'rol.rol',
        'rol.nombre',
        'rol.descripcion',
        'rol.estado',
      ])
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'rol':
        query.addOrderBy('rol.rol', sentido)
        break
      case 'nombre':
        query.addOrderBy('rol.nombre', sentido)
        break
      case 'descripcion':
        query.addOrderBy('rol.descripcion', sentido)
        break
      case 'estado':
        query.addOrderBy('rol.estado', sentido)
        break
      default:
        query.addOrderBy('rol.id', 'ASC')
    }
    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('rol.nombre ilike :filtro', { filtro: `%${filtro}%` })
          qb.orWhere('rol.rol ilike :filtro', { filtro: `%${filtro}%` })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async buscarPorNombreRol(rol: string, transaction?: EntityManager) {
    const repo = transaction
      ? transaction.getRepository(Rol)
      : this.dataSource.getRepository(Rol)
    return await repo.createQueryBuilder('rol').where({ rol: rol }).getOne()
  }

  async buscarPorNombresRoles(
    roles: string[],
    transaction?: EntityManager,
    idEntidad: string | undefined = undefined
  ) {
    const repo = (transaction ?? this.dataSource)
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .where('rol.rol in (:...roles) and rol.estado = :estado', {
        roles,
        estado: RolEstado.ACTIVE,
      })
    if (idEntidad) {
      repo.andWhere('rol.idEntidad = :idEntidad', {
        idEntidad,
      })
    }
    return await repo.getMany()
  }

  async buscarPorIdsRoles(ids: string[], transaction?: EntityManager) {
    const repo = (transaction ?? this.dataSource)
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .where('rol.id in (:...ids)', {
        ids,
      })
      .andWhere('rol.estado = :estado', {
        estado: RolEstado.ACTIVE,
      })
    return await repo.getMany()
  }

  async listarRolesPorUsuario(idUsuario: string, excluir: Array<string>) {
    return await this.dataSource
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect(
        'usuarioRol.rol',
        'rol',
        'rol.estado = :estado and rol.rol != :rol',
        {
          estado: RolEstado.ACTIVE,
          rol: RolEnum.SOLICITANTE,
        }
      )
      .where(
        'usuarioRol.idUsuario = :idUsuario and usuarioRol.estado != :estadoBorrado and rol.id not in (:...excluir)',
        {
          idUsuario,
          estadoBorrado: UsuarioRolEstado.DELETE,
          excluir,
        }
      )
      .getMany()
  }

  async obtenerRolesPorUsuario(idUsuario: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .leftJoinAndSelect('rol.usuarioRol', 'usuarioRol')
      .select(['rol.id', 'rol.rol'])
      .where('usuarioRol.idUsuario = :idUsuario', { idUsuario })
      .andWhere('usuarioRol.estado = :estadoUsuarioRol', {
        estadoUsuarioRol: UsuarioRolEstado.ACTIVE,
      })
      .getMany()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .where({ id })
      .getOne()
  }

  async crear(
    rolDto: CrearRolDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Rol)
      .save(new Rol({ ...rolDto, usuarioCreacion: usuarioAuditoria }))
  }

  async actualizar(
    id: string,
    rolDto: Partial<CrearRolDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Rol).update(
      { id },
      new Rol({
        ...rolDto,
        usuarioModificacion: usuarioAuditoria,
      })
    )
  }

  async buscarPorIdEntidad(
    idEntidad: string,
    tipoRol: string[],
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .where({ idEntidad })
      .andWhere('rol.rol IN (:...tipoRol)', { tipoRol })
      .getMany()
  }

  async obtenerEntidadPorUsuarioRol(
    idUsuario: string,
    idRol: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioRol)
      .createQueryBuilder('usuarioRol')
      .leftJoinAndSelect('usuarioRol.entidad', 'entidad')
      .leftJoinAndSelect('usuarioRol.usuario', 'usuario')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where({ idUsuario, idRol })
      .andWhere('usuarioRol.estado = :estado', {
        estado: UsuarioRolEstado.ACTIVE,
      })
      .getOne()
  }

  async obtenerPoridRolSuperior(
    idRolSuperior: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Rol)
      .createQueryBuilder('rol')
      .where({ idSuperior: idRolSuperior })
      .getMany()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
