import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { TramiteAprobacion } from '../entity/tramite-aprobacion.entity'
import {
  ActualizarTramiteAprobacionDto,
  CrearTramiteAprobacionDto,
} from '../dto'

@Injectable()
export class TramiteAprobacionRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    tramiteAprobacionDto: CrearTramiteAprobacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteAprobacion)
      .save(
        new TramiteAprobacion({
          ...tramiteAprobacionDto,
          usuarioCreacion: usuarioAuditoria,
        })
      )
  }

  async buscarPorUuidDocumento(
    uuidDocumento: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteAprobacion)
      .createQueryBuilder('tramiteAprobacion')
      .leftJoinAndSelect('tramiteAprobacion.tramiteArchivo', 'tramiteArchivo')
      .where({ uuidDocumento })
      .getOne()
  }

  async actualizar(
    id: string,
    tramiteAprobacionDto: ActualizarTramiteAprobacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(TramiteAprobacion)
      .update(
        { id },
        { ...tramiteAprobacionDto, usuarioModificacion: usuarioAuditoria }
      )
  }
}
