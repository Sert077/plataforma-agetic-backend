import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { UsuarioAsignado } from '../entity/usuario-asignado.entity'
import { CrearUsuarioAsignadoDto } from '../dto/usuario-asignado.dto'
import { UsuarioAsignadoEstado } from '../constant'

@Injectable()
export class UsuarioAsignadoRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerPorIdAsignacionPermiso(
    idAsignacionPermiso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioAsignado)
      .createQueryBuilder('usuarioAsignado')
      .where('usuarioAsignado.idAsignacionPermiso = :idAsignacionPermiso', {
        idAsignacionPermiso,
      })
      .getMany()
  }

  async crear(
    usuarioAsignadoDto: CrearUsuarioAsignadoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(UsuarioAsignado)
      .save(
        new UsuarioAsignado({
          ...usuarioAsignadoDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async activar(
    idAsignacionPermiso: string,
    usuariosAsignados: Array<string>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioAsignado)
      .createQueryBuilder()
      .update(UsuarioAsignado)
      .set({
        estado: UsuarioAsignadoEstado.ACTIV0,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idAsignacionPermiso = :idAsignacionPermiso', {
        idAsignacionPermiso,
      })
      .andWhere('idUsuario IN(:...ids)', { ids: usuariosAsignados })
      .execute()
  }

  async inactivar(
    idAsignacionPermiso: string,
    usuariosAsignados: Array<string>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    return await (transaction ?? this.dataSource)
      .getRepository(UsuarioAsignado)
      .createQueryBuilder()
      .update(UsuarioAsignado)
      .set({
        estado: UsuarioAsignadoEstado.INACTIV0,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idAsignacionPermiso = :idAsignacionPermiso', {
        idAsignacionPermiso,
      })
      .andWhere('idUsuario IN(:...ids)', { ids: usuariosAsignados })
      .execute()
  }

  async obtenerOrdenMax(
    idAsignacionPermiso: string,
    transaccion?: EntityManager
  ): Promise<number> {
    const result = await (transaccion ?? this.dataSource.manager)
      .getRepository(UsuarioAsignado)
      .createQueryBuilder('usuarioAsignado')
      .select('MAX(usuarioAsignado.orden)', 'maxOrden')
      .where('usuarioAsignado.idAsignacionPermiso = :idAsignacionPermiso', {
        idAsignacionPermiso,
      })
      .getRawOne()

    return result?.maxOrden || 0
  }
}
