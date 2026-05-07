import { Inject, Injectable, NotFoundException } from '@nestjs/common'

import { BaseService } from '@/common/base'
import { Messages } from '@/common/constants/response-messages'
import { EntityManager } from 'typeorm'
import { IOPDto } from './iop.dto'
import { IOPRepository } from './iop.repository'

@Injectable()
export class IOPService extends BaseService {
  constructor(
    @Inject(IOPRepository)
    private iopRepositorio: IOPRepository
  ) {
    super()
  }

  async obtenerPorId(idIOP: string, transaccion?: EntityManager) {
    const iop = await this.iopRepositorio.buscarPorId(idIOP, transaccion)
    if (!iop) throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    if (iop.metadata?.usado)
      throw new NotFoundException('Esta contrastación ya no es válido')
    return iop
  }

  async crear(
    iopDto: IOPDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.iopRepositorio.crear(
      iopDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async actualizar(
    idIOP: string,
    iopDto: Partial<IOPDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.iopRepositorio.actualizar(
      idIOP,
      iopDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const iop = await this.iopRepositorio.buscarPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
    if (!iop) throw new NotFoundException(Messages.NOT_FOUND_IOP)
    return iop
  }

  //para errores
  async optenerPorIdTramitePasoError(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await this.iopRepositorio.buscarPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
  }
}
