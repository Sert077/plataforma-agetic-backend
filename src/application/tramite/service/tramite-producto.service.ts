import { BaseService } from '@/common/base'
import { Inject, Injectable } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { CrearTramiteProductoDto } from '../dto'
import { TramiteProductoRepository } from '../repository/tramite-producto.repository'

@Injectable()
export class TramiteProductoService extends BaseService {
  constructor(
    @Inject(TramiteProductoRepository)
    private tramiteProductoRepository: TramiteProductoRepository
  ) {
    super()
  }

  async crearProductos(
    tramiteProductos: CrearTramiteProductoDto[],
    idTramitePaso: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.tramiteProductoRepository.crearProductos(
      tramiteProductos,
      idTramitePaso,
      usuarioAuditoria,
      transaccion
    )
  }

  async listarPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await this.tramiteProductoRepository.listarPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
  }
}
