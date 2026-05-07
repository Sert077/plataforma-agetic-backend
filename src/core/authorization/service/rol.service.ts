import { BaseService } from '@/common/base'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'

import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Messages } from '../../../common/constants/response-messages'
import { RolEstado } from '../../../core/authorization/constant'
import { RolRepository } from '../repository/rol.repository'
import { CrearRolDto } from '../dto/crear-rol.dto'
import { EntityManager } from 'typeorm'
@Injectable()
export class RolService extends BaseService {
  constructor(
    @Inject(RolRepository)
    private rolRepositorio: RolRepository
  ) {
    super()
  }

  async listar(idSuperior: string) {
    const roles = await this.rolRepositorio.listar(idSuperior)
    return roles
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    return await this.rolRepositorio.listarTodos(paginacionQueryDto)
  }

  async crear(
    rolDto: CrearRolDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.rolRepositorio.crear(
      rolDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async actualizar(
    id: string,
    rolDto: CrearRolDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const rol = await this.rolRepositorio.buscarPorId(id, transaccion)
    if (!rol) {
      throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
    }

    await this.rolRepositorio.actualizar(
      id,
      rolDto,
      usuarioAuditoria,
      transaccion
    )
    return { id }
  }

  async activar(idRol: string, usuarioAuditoria: string) {
    const rol = await this.rolRepositorio.buscarPorId(idRol)
    if (!rol) {
      throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
    }

    const rolDto = new CrearRolDto()
    rolDto.estado = RolEstado.ACTIVE
    await this.rolRepositorio.actualizar(idRol, rolDto, usuarioAuditoria)
    return { id: idRol, estado: rolDto.estado }
  }

  async inactivar(idRol: string, usuarioAuditoria: string) {
    const rol = await this.rolRepositorio.buscarPorId(idRol)
    if (!rol) {
      throw new NotFoundException(Messages.NO_PERMISSION_FOUND)
    }

    const rolDto = new CrearRolDto()
    rolDto.estado = RolEstado.INACTIVE
    await this.rolRepositorio.actualizar(idRol, rolDto, usuarioAuditoria)
    return { id: idRol, estado: rolDto.estado }
  }

  async buscarPorNombreRol(nombre: string, transaccion?: EntityManager) {
    const rol = await this.rolRepositorio.buscarPorNombreRol(
      nombre,
      transaccion
    )
    if (!rol) {
      throw new NotFoundException(Messages.NOT_FOUND_ROLE)
    }
    return rol
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    const rol = await this.rolRepositorio.buscarPorId(id, transaccion)
    if (!rol) {
      throw new NotFoundException(Messages.NOT_FOUND_ROLE)
    }
    return rol
  }

  async listarRolesPorIdEntidad(
    idEntidad: string,
    tipoRol: string[],
    transaccion?: EntityManager
  ) {
    return await this.rolRepositorio.buscarPorIdEntidad(
      idEntidad,
      tipoRol,
      transaccion
    )
  }
}
