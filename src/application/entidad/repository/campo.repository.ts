import { DataSource, EntityManager } from 'typeorm'
import { Injectable } from '@nestjs/common'

import { EstadoCampo } from '../constants'
import { CampoDtoDB } from '../dtos'
import { Campo } from '../entity'

@Injectable()
export class CampoRepository {
  constructor(private dataSource: DataSource) {}

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Campo)
      .createQueryBuilder('campo')
      .where({ id })
      .select([
        'campo.id',
        'campo.icono',
        'campo.tipo',
        'campo.titulo',
        'campo.categoria',
        'campo.descripcion',
        'campo.datos',
        'campo.estado',
      ])
      .getOne()
  }

  async crear(
    campoDto: CampoDtoDB,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const campo = await (transaccion ?? this.dataSource)
      .getRepository(Campo)
      .save(new Campo({ ...campoDto, usuarioCreacion: usuarioAuditoria }))
    return { id: campo.id }
  }

  async actualizar(
    id: string,
    campoDto: Partial<CampoDtoDB>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .getRepository(Campo)
      .update({ id }, { ...campoDto, usuarioModificacion: usuarioAuditoria })
    return
  }

  async listar(tipoFormulario: string) {
    return await this.dataSource
      .getRepository(Campo)
      .createQueryBuilder('campo')
      .where('campo.estado = :estado', { estado: EstadoCampo.ACTIVO })
      .select([
        'campo.id',
        'campo.icono',
        'campo.tipo',
        'campo.titulo',
        'campo.categoria',
        'campo.descripcion',
        'campo.datos',
        'campo.estado',
        'campo.grupos',
      ])
      .andWhere(':tipoFormulario = ANY(campo.grupos)', { tipoFormulario })
      .getMany()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
