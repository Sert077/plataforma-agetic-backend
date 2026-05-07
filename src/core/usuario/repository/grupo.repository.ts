import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Grupo } from '../entity/grupo.entity'
import {
  ActualizarEstadoGrupoDto,
  FiltroGrupoDto,
  GrupoDto,
} from '../dto/grupo.dto'
import {
  GrupoEstado,
  GrupoUsuarioEstado,
} from '../../../application/flujo/constant'
import { Status } from '@/common/constants'

@Injectable()
export class GrupoRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Grupo)
      .createQueryBuilder('grupo')
      .select([
        'grupo.id',
        'grupo.nombre',
        'grupo.descripcion',
        'grupo.estado',
        'grupo.idEntidad',
        'grupo.esSolicitante',
      ])
      .where({ id })
      .getOne()
  }

  async buscarPorNombre(
    nombre: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Grupo)
      .createQueryBuilder('grupo')
      .select(['grupo.id', 'grupo.nombre', 'grupo.descripcion', 'grupo.estado'])
      .where({ nombre, idEntidad, estado: GrupoEstado.PUBLICADO })
      .getOne()
  }

  async crear(
    grupoDto: GrupoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Grupo).save(
      new Grupo({
        ...grupoDto,
        usuarioCreacion: usuarioAuditoria,
      })
    )
  }

  async actualizar(
    id: string,
    grupoDto: GrupoDto | ActualizarEstadoGrupoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Grupo)
      .update({ id }, { ...grupoDto, usuarioModificacion: usuarioAuditoria })
  }

  async listar(idEntidad: string, filtroGrupoDto: FiltroGrupoDto) {
    const { limite, saltar, filtro, orden, sentido, descripcion, estado } =
      filtroGrupoDto
    const query = this.dataSource
      .getRepository(Grupo)
      .createQueryBuilder('grupo')
      .leftJoinAndSelect(
        'grupo.grupoUsuario',
        'grupoUsuario',
        'grupoUsuario.estado = :estadoGU',
        { estadoGU: GrupoUsuarioEstado.ACTIVE }
      )
      .select([
        'grupo.id',
        'grupo.nombre',
        'grupo.descripcion',
        'grupo.idEntidad',
        'grupo.esSolicitante',
        'grupo.estado',
        'grupo.fechaCreacion',
        'grupoUsuario.id',
        'grupoUsuario.idUsuario',
      ])
      .where('grupo.idEntidad = :idEntidad', { idEntidad })
      .andWhere('grupo.estado != :estadoExcluido', {
        estadoExcluido: GrupoEstado.BORRADO,
      })
      .andWhere(
        '(grupo.esSolicitante = :esSolicitanteFalse OR grupo.esSolicitante IS NULL)',
        {
          esSolicitanteFalse: false,
        }
      )
      .take(limite)
      .skip(saltar)

    if (estado) {
      query.andWhere('grupo.estado = :estado', {
        estado: GrupoEstado.PUBLICADO,
      })
    }

    switch (orden) {
      case 'nombre':
        query.addOrderBy('grupo.nombre', sentido)
        break
      case 'descripcion':
        query.addOrderBy('grupo.descripcion', sentido)
        break
      default:
        query.orderBy('grupo.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('grupo.nombre ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }

    if (descripcion) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('grupo.descripcion ilike :descripcion', {
            descripcion: `%${descripcion}%`,
          })
        })
      )
    }
    return await query.getManyAndCount()
  }

  async listarSimple(idEntidad: string) {
    return await this.dataSource
      .getRepository(Grupo)
      .createQueryBuilder('grupo')
      .select([
        'grupo.id',
        'grupo.nombre',
        'grupo.descripcion',
        'grupo.estado',
        'grupo.esSolicitante',
      ])
      .where('grupo.idEntidad = :idEntidad AND grupo.estado = :estadoGrupo', {
        idEntidad,
        estadoGrupo: GrupoEstado.PUBLICADO,
      })
      .getMany()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }

  async listarGruposDeUnUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const repository = transaccion
      ? transaccion.getRepository(Grupo)
      : this.dataSource.getRepository(Grupo)
    const query = repository
      .createQueryBuilder('grupo')
      .leftJoinAndSelect(
        'grupo.grupoUsuario',
        'grupoUsuario',
        'grupoUsuario.estado = :estadoGU',
        { estadoGU: GrupoUsuarioEstado.ACTIVE }
      )
      .leftJoin(
        'grupoUsuario.usuario',
        'usuario',
        'usuario.estado = :estadoGU',
        { estadoUsuarios: Status.ACTIVE }
      )
      .select([
        'grupo.id',
        'grupo.nombre',
        'grupo.descripcion',
        'grupo.idEntidad',
        'grupo.estado',
        'grupo.fechaCreacion',
        'grupoUsuario.id',
        'grupoUsuario.idUsuario',
      ])
      .andWhere('grupo.estado != :estadoExcluido', {
        estadoExcluido: GrupoEstado.BORRADO,
      })
      .andWhere('usuario.id = :idUsuario', { idUsuario })
    return await query.getMany()
  }

  async obtenerGrupoSolicitenteDeUnaUnidad(
    idUnidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Grupo)
      .createQueryBuilder('grupo')
      .select([
        'grupo.id',
        'grupo.nombre',
        'grupo.descripcion',
        'grupo.estado',
        'grupo.idEntidad',
      ])
      .where('grupo.idEntidad = :idUnidad ', { idUnidad })
      .andWhere('grupo.esSolicitante = :esSolicitante', { esSolicitante: true })
      .getOne()
  }

  async crearGrupoSolicitante(
    grupoDto: GrupoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Grupo).save(
      new Grupo({
        ...grupoDto,
        esSolicitante: true,
        estado: GrupoEstado.PUBLICADO,
        usuarioCreacion: usuarioAuditoria,
      })
    )
  }
}
