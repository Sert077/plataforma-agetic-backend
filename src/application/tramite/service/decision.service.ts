import { BaseService } from '@/common/base'
import { Messages } from '@/common/constants/response-messages'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { EntityManager } from 'typeorm'
import { DecisionDto } from '../dto'
import { DecisionRepository } from '../repository/decison.repository'

@Injectable()
export class DecisionService extends BaseService {
  constructor(
    @Inject(DecisionRepository)
    private decisionRepositorio: DecisionRepository
  ) {
    super()
  }

  async obtenerPorId(idDecision: string, transaccion?: EntityManager) {
    const decision = await this.decisionRepositorio.buscarPorId(
      idDecision,
      transaccion
    )
    if (!decision) throw new NotFoundException(Messages.NOT_FOUND_DECISION)
    return decision
  }

  async crear(
    decisionDto: DecisionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.decisionRepositorio.crear(
      decisionDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async actualizar(
    idDecision: string,
    decisionDto: Partial<DecisionDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.decisionRepositorio.actualizar(
      idDecision,
      decisionDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async obtenerPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    const decision = await this.decisionRepositorio.obternerPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
    if (!decision) throw new NotFoundException(Messages.NOT_FOUND_DECISION)
    return decision
  }

  async obtenerPorIdPaso(idTramitePaso: string, transaccion?: EntityManager) {
    const decision = await this.decisionRepositorio.obternerPorIdTramitePaso(
      idTramitePaso,
      transaccion
    )
    return decision
  }
}
