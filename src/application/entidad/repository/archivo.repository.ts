import { DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { ArchivoEstado, TipoArchivoEntidad } from '../constants'
import { ArchivoDto } from '../dtos'
import { Archivo } from '../entity'

@Injectable()
export class ArchivoRepository {
  constructor(private dataSource: DataSource) {}

  async listar(idEntidad: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Archivo)
      .createQueryBuilder('archivo')
      .where({ idEntidad })
      .andWhere('archivo.estado = :estado', { estado: ArchivoEstado.ACTIVO })
      .getMany()
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Archivo)
      .createQueryBuilder('archivo')
      .where({ id })
      .andWhere('archivo.estado = :estado', { estado: ArchivoEstado.ACTIVO })
      .getOne()
  }

  async obtenerLogoYMarcaPorEntidad(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    const resultado = await (transaccion ?? this.dataSource)
      .getRepository(Archivo)
      .createQueryBuilder('archivo')
      .where('archivo.idEntidad = :idEntidad', { idEntidad })
      .andWhere('archivo.estado = :estado', { estado: ArchivoEstado.ACTIVO })
      .getMany()

    return {
      logo: resultado.find((r) => r.tipo === TipoArchivoEntidad.LOGO),
      marca: resultado.find((r) => r.tipo === TipoArchivoEntidad.MARCA_DE_AGUA),
    }
  }

  async obtenerLogoPorEntidad(idEntidad: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Archivo)
      .createQueryBuilder('archivo')
      .where('archivo.idEntidad = :idEntidad', { idEntidad })
      .andWhere('archivo.tipo = :tipo', { tipo: TipoArchivoEntidad.LOGO })
      .andWhere('archivo.estado = :estado', { estado: ArchivoEstado.ACTIVO })
      .getOne()
  }

  async obtenerMarcaAguaPorEntidad(
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Archivo)
      .createQueryBuilder('archivo')
      .where('archivo.idEntidad = :idEntidad', { idEntidad })
      .andWhere('archivo.tipo = :tipo', {
        tipo: TipoArchivoEntidad.MARCA_DE_AGUA,
      })
      .andWhere('archivo.estado = :estado', { estado: ArchivoEstado.ACTIVO })
      .getOne()
  }

  async crear(
    archivoDto: ArchivoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Archivo)
      .save(new Archivo({ ...archivoDto, usuarioCreacion: usuarioAuditoria }))
  }

  async insertar(
    entidadesDto: ArchivoDto[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource).getRepository(Archivo).insert(
      entidadesDto.map((archivoDto) => {
        return new Archivo({ ...archivoDto, usuarioCreacion: usuarioAuditoria })
      })
    )
  }

  async actualizar(
    id: string,
    archivoDto: Partial<ArchivoDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Archivo)
      .update({ id }, { ...archivoDto, usuarioModificacion: usuarioAuditoria })
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
