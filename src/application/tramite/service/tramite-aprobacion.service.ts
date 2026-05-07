import { BaseService } from '@/common/base'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { TramiteAprobacionRepository } from '../repository/tramite-aprobacion.repository'
import {
  ActualizarTramiteAprobacionDto,
  CrearTramiteAprobacionDto,
} from '../dto'

@Injectable()
export class TramiteAprobacionService extends BaseService {
  constructor(
    @Inject(TramiteAprobacionRepository)
    private tramiteAprobacionRepositorio: TramiteAprobacionRepository
  ) {
    super()
  }

  async buscarPorUuidDocumento(
    uuidDocumento: string,
    transaction?: EntityManager
  ) {
    const tramiteAprobacion =
      await this.tramiteAprobacionRepositorio.buscarPorUuidDocumento(
        uuidDocumento,
        transaction
      )
    if (!tramiteAprobacion)
      throw new NotFoundException('No existe trámite aprobación')
    return tramiteAprobacion
  }

  async crear(
    tramiteAprobacionDto: CrearTramiteAprobacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.tramiteAprobacionRepositorio.crear(
      tramiteAprobacionDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async actualizar(
    id: string,
    tramiteAprobacionDto: ActualizarTramiteAprobacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await this.tramiteAprobacionRepositorio.actualizar(
      id,
      tramiteAprobacionDto,
      usuarioAuditoria,
      transaccion
    )
  }
}
