import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager, In } from 'typeorm'
import { CrearGrupoUsuarioDto } from '../dto/grupo-usuario.dto'
import { GrupoUsuario } from '../entity/grupo-usuario.entity'
import { GrupoUsuarioEstado } from '../../../application/flujo/constant'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'

@Injectable()
export class GrupoUsuarioRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder('grupoUsuario')
      .select([
        'grupoUsuario.id',
        'grupoUsuario.idGrupo',
        'grupoUsuario.idUsuario',
      ])
      .where({ id })
      .getOne()
  }

  async crear(
    crearGrupoUsuarioDto: CrearGrupoUsuarioDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .save(
        new GrupoUsuario({
          ...crearGrupoUsuarioDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async listarUsuariosPorGrupo(
    idGrupo: string,
    paginacion: PaginacionQueryDto,
    transaccion?: EntityManager
  ) {
    const { orden, limite, saltar, sentido, filtro } = paginacion
    const query = (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder('grupoUsuario')
      .leftJoinAndSelect('grupoUsuario.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'grupoUsuario.id',
        'grupoUsuario.fechaCreacion',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.tipoDocumento',
      ])
      .where('grupoUsuario.idGrupo = :idGrupo', { idGrupo })
      .andWhere('grupoUsuario.estado = :estado', {
        estado: GrupoUsuarioEstado.ACTIVE,
      })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.addOrderBy('persona.nombres', sentido)
        break
      default:
        query.addOrderBy('grupoUsuario.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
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

  async listarPorIdGrupo(idGrupo: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder('grupoUsuario')
      .select([
        'grupoUsuario.id',
        'grupoUsuario.estado',
        'grupoUsuario.idUsuario',
        'grupoUsuario.idGrupo',
      ])
      .where('grupoUsuario.idGrupo = :idGrupo', { idGrupo })
      .getMany()
  }

  async listarPorIdUsuario(idUsuario: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder('grupoUsuario')
      .select([
        'grupoUsuario.id',
        'grupoUsuario.estado',
        'grupoUsuario.idUsuario',
        'grupoUsuario.idGrupo',
      ])
      .where('grupoUsuario.idUsuario = :idUsuario', { idUsuario })
      .getMany()
  }

  async activar(
    idGrupo: string,
    idsUsuarios: Array<string>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder()
      .update(GrupoUsuario)
      .set({
        estado: GrupoUsuarioEstado.ACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idGrupo = :idGrupo', { idGrupo })
      .andWhere('idUsuario IN(:...ids)', { ids: idsUsuarios })
      .execute()
  }

  async activarPorIdsGrupos(
    idUsuario: string,
    idsGrupos: Array<string>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder()
      .update(GrupoUsuario)
      .set({
        estado: GrupoUsuarioEstado.ACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idUsuario = :idUsuario', { idUsuario })
      .andWhere('idGrupo IN(:...ids)', { ids: idsGrupos })
      .execute()
  }

  async inactivar(
    idGrupo: string,
    idsUsuarios: Array<string>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder()
      .update(GrupoUsuario)
      .set({
        estado: GrupoUsuarioEstado.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idGrupo = :idGrupo', { idGrupo })
      .andWhere('idUsuario IN(:...ids)', { ids: idsUsuarios })
      .execute()
  }

  async inactivarPorIdsGrupos(
    idUsuario: string,
    idsGrupos: Array<string>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .createQueryBuilder()
      .update(GrupoUsuario)
      .set({
        estado: GrupoUsuarioEstado.INACTIVE,
        usuarioModificacion: usuarioAuditoria,
      })
      .where('idUsuario = :idUsuario', { idUsuario })
      .andWhere('idGrupo IN(:...ids)', { ids: idsGrupos })
      .execute()
  }

  async inactivarAsignaciones(
    idsAsignaciones: string[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(GrupoUsuario)
      .update(
        { id: In(idsAsignaciones) },
        {
          estado: GrupoUsuarioEstado.INACTIVE,
          usuarioModificacion: usuarioAuditoria,
        }
      )
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
