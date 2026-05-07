import { BaseService } from '@/common/base'
import { Messages } from '@/common/constants/response-messages'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { TramitePagoRepository } from '../repository/tramite-pago.repository'
import { ActualizarTramitePagoDto, CrearTramitePagoDto } from '../dto'

@Injectable()
export class TramitePagoService extends BaseService {
  constructor(
    @Inject(TramitePagoRepository)
    private tramitePagoRepositorio: TramitePagoRepository
  ) {
    super()
  }

  async crear(
    tramitePagoDto: CrearTramitePagoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.tramitePagoRepositorio.crear(
      tramitePagoDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async actualizar(
    id: string,
    tramitePagoDto: ActualizarTramitePagoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await this.obtenerPorId(id, transaccion)
    await this.tramitePagoRepositorio.actualizar(
      id,
      tramitePagoDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    const tramitePago = await this.tramitePagoRepositorio.buscarPorId(
      id,
      transaccion
    )
    if (!tramitePago)
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_PAGO)
    return tramitePago
  }

  async obtenerPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const tramitePago =
      await this.tramitePagoRepositorio.buscarPorIdTramitePaso(
        idTramitePaso,
        transaccion
      )
    if (!tramitePago)
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_PAGO)
    return tramitePago
  }

  async obtenerPorCodigoSeguimiento(
    codigoSeguimiento: string,
    transaccion?: EntityManager
  ) {
    const tramitePago =
      await this.tramitePagoRepositorio.buscarPorCodigoSeguimiento(
        codigoSeguimiento,
        transaccion
      )
    if (!tramitePago)
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_PAGO)
    return tramitePago
  }
}
