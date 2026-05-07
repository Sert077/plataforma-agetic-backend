import { Brackets, DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { CredencialEstado, PeticionEstado, TipoCredencial } from '../constants'
import { FiltroCredencialDto } from '../dtos'
import { Credencial, Peticion } from '../entity'
import {
  ActualizarCredencialDto,
  ActualizarEstadoCredencialDto,
  CredencialDto,
} from '../dtos'

@Injectable()
export class CredencialRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerPorId(idCredencial: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .select([
        'credencial.id',
        'credencial.nombre',
        'credencial.descripcion',
        'credencial.credencial',
        'credencial.estado',
        'credencial.tipo',
        'credencial.codigo',
      ])
      .where({ id: idCredencial })
      .getOne()
  }

  async obtenerPorIdParaDescifrar(
    idCredencial: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .select([
        'credencial.id',
        'credencial.nombre',
        'credencial.descripcion',
        'credencial.credencial',
        'credencial.estado',
        'credencial.tipo',
        'credencial.codigo',
        'credencial.idEntidad',
        'credencial.contrasena',
      ])
      .where({ id: idCredencial })
      .getOne()
  }

  async obtenerCertificadoPorId(
    idCertificado: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .select([
        'credencial.id',
        'credencial.nombre',
        'credencial.descripcion',
        'credencial.credencial',
        'credencial.estado',
        'credencial.tipo',
        'credencial.codigo',
        'credencial.idEntidad',
        'credencial.contrasena',
      ])
      .where({ id: idCertificado })
      .andWhere({ tipo: TipoCredencial.CERTIFICADO })
      .getOne()
  }

  async obtenerPorIdYEntidad(
    idCredencial: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .select([
        'credencial.id',
        'credencial.nombre',
        'credencial.descripcion',
        'credencial.credencial',
        'credencial.estado',
        'credencial.idEntidad',
        'credencial.contrasena',
        'credencial.tipo',
      ])
      .where({ id: idCredencial })
      .andWhere('credencial.idEntidad = :idEntidad', { idEntidad })
      .getOne()
  }

  async crear(
    credencialDto: CredencialDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .save(
        new Credencial({ ...credencialDto, usuarioCreacion: usuarioAuditoria })
      )
  }

  async actualizar(
    id: string,
    credencialDto:
      | Partial<ActualizarCredencialDto>
      | ActualizarEstadoCredencialDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .update(
        { id },
        { ...credencialDto, usuarioModificacion: usuarioAuditoria }
      )
  }

  async listarConFiltros(
    idEntidad: string,
    filtroCredencialDto: FiltroCredencialDto
  ) {
    const { limite, saltar, filtro, orden, sentido, estado, tipos } =
      filtroCredencialDto
    const query = this.dataSource
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .where('credencial.idEntidad = :idEntidad', { idEntidad })
      .andWhere('credencial.tipo IN (:...tipos)', { tipos })
      .andWhere('credencial.estado != :estado', {
        estado: CredencialEstado.BORRADO,
      })
      .take(limite)
      .skip(saltar)

    switch (orden) {
      case 'nombre':
        query.addOrderBy('credencial.nombre', sentido)
        break
      case 'descripcion':
        query.addOrderBy('credencial.descripcion', sentido)
        break
      case 'estado':
        query.addOrderBy('credencial.estado', sentido)
        break
      default:
        query.orderBy('credencial.fechaCreacion', 'DESC')
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('credencial.nombre ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('credencial.descripcion ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }
    if (estado) {
      query.andWhere('credencial.estado = :estadoVisible', {
        estadoVisible: estado,
      })
    }
    query.select([
      'credencial.id',
      'credencial.nombre',
      'credencial.descripcion',
      'credencial.estado',
      'credencial.fechaCreacion',
      'credencial.tipo',
    ])
    return await query.getManyAndCount()
  }

  async listar(idEntidad: string, tipos: TipoCredencial[]) {
    return await this.dataSource
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .select(['credencial.id', 'credencial.nombre'])
      .where('credencial.idEntidad = :idEntidad', { idEntidad })
      .andWhere('credencial.tipo IN (:...tipos)', { tipos })
      .andWhere('credencial.estado = :estado', {
        estado: CredencialEstado.PUBLICADO,
      })
      .getMany()
  }

  async credencialEnUso(
    idCredencial: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Peticion)
      .createQueryBuilder('peticion')
      .where(
        `peticion.idEntidad = :idEntidad and peticion.estado = :estado and peticion.encabezados @> :value`,
        {
          idEntidad,
          estado: PeticionEstado.PUBLICADO,
          value: JSON.stringify([{ valor: idCredencial }]),
        }
      )
      .select(['peticion.id', 'peticion.titulo'])
      .getMany()
  }

  async obtenerDatosCertificado(
    idCredencial: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .where({ id: idCredencial })
      .andWhere('credencial.idEntidad = :idEntidad', { idEntidad })
      .getOne()
  }

  async obtenerPorCodigo(
    codigo: string,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Credencial)
      .createQueryBuilder('credencial')
      .where({ codigo, idEntidad, estado: CredencialEstado.PUBLICADO })
      .getOne()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
