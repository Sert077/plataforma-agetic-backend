import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { CrearTramitePagoDto } from '../dto'
import { TramitePago } from '../entity/tramite-pago.entity'

@Injectable()
export class TramitePagoRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    tramitePagoDto: CrearTramitePagoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePago)
      .save(
        new TramitePago({
          ...tramitePagoDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async actualizar(
    id: string,
    tramitePagoDto: Partial<CrearTramitePagoDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePago)
      .update(
        { id },
        { ...tramitePagoDto, usuarioModificacion: usuarioAuditoria }
      )
  }

  async buscarPorId(id: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePago)
      .createQueryBuilder('tramitePaso')
      .where({ id })
      .getOne()
  }

  async buscarPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePago)
      .createQueryBuilder('tramitePago')
      .where({ idTramitePaso })
      .orderBy('tramitePago.fechaCreacion', 'DESC')
      .getOne()
  }

  async buscarPorCodigoSeguimiento(
    codigoTransaccion: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramitePago)
      .createQueryBuilder('tramitePaso')
      .where({ codigoTransaccion })
      .getOne()
  }
}
