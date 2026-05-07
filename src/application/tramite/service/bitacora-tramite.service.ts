import { BaseService } from '@/common/base'
import { Inject, Injectable } from '@nestjs/common'
import { BitacoraTramiteRepository } from '../repository/bitacora-tramite.repository'
import { EntityManager } from 'typeorm'
import { CrearBitacoraTramiteDto } from '../dto'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { TramitePasoService } from './tramite-paso.service'

@Injectable()
export class BitacoraTramiteService extends BaseService {
  constructor(
    @Inject(BitacoraTramiteRepository)
    private readonly bitacoraTramiteRepository: BitacoraTramiteRepository,
    private readonly tramitePasoService: TramitePasoService
  ) {
    super()
  }

  async crear(
    bitacoraTramiteDto: CrearBitacoraTramiteDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await this.tramitePasoService.obtenerPorId(
      bitacoraTramiteDto.idTramitePaso,
      transaccion
    )

    return await this.bitacoraTramiteRepository.crear(
      bitacoraTramiteDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerBitacoras(
    idTramiteCertificacion: string,
    paginacionQueryDto: PaginacionQueryDto,
    transaccion?: EntityManager
  ) {
    return await this.bitacoraTramiteRepository.listar(
      idTramiteCertificacion,
      paginacionQueryDto,
      transaccion
    )
  }
}
