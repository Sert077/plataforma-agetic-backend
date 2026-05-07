import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { IOPDto } from './iop.dto'
import { IOP } from './iop.entity'

@Injectable()
export class IOPRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    iopDto: IOPDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const iop = await (transaccion ?? this.dataSource)
      .getRepository(IOP)
      .save(new IOP({ ...iopDto, usuarioCreacion: usuarioAuditoria }))
    return { id: iop.id }
  }

  async buscarPorId(idIOP: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(IOP)
      .createQueryBuilder('iop')
      .where('iop.id = :id', { id: idIOP })
      .select([
        'iop.id',
        'iop.servicio',
        'iop.entrada',
        'iop.respuesta',
        'iop.metadata',
      ])
      .getOne()
  }

  async buscarPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(IOP)
      .createQueryBuilder('iop')
      .where({ idTramitePaso })
      .select([
        'iop.id',
        'iop.servicio',
        'iop.entrada',
        'iop.respuesta',
        'iop.metadata',
      ])
      .getOne()
  }
  T
  async actualizar(
    idIOP: string,
    iopDto: Partial<IOPDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .update(IOP)
      .set({ ...iopDto, usuarioModificacion: usuarioAuditoria })
      .where({ id: idIOP })
      .execute()
    return
  }
}
