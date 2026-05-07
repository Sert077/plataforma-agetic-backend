import { Injectable } from '@nestjs/common'
import { DecisionDto } from '../dto'
import { EntityManager } from 'typeorm/entity-manager/EntityManager'
import { DataSource } from 'typeorm'
import { Decision } from '../entity/decision.entity'

@Injectable()
export class DecisionRepository {
  constructor(private dataSource: DataSource) {}

  async crear(
    decisionDto: DecisionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const decision = await (transaccion ?? this.dataSource)
      .getRepository(Decision)
      .save(new Decision({ ...decisionDto, usuarioCreacion: usuarioAuditoria }))
    return { id: decision.id }
  }

  async actualizar(
    idDecision: string,
    decisionDto: Partial<DecisionDto>,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    await (transaccion ?? this.dataSource)
      .createQueryBuilder()
      .update(Decision)
      .set({ ...decisionDto, usuarioCreacion: usuarioAuditoria })
      .where({ id: idDecision })
      .execute()
    return
  }

  async obternerPorIdTramitePaso(
    idTramitePaso: string,
    transaccion?: EntityManager
  ) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Decision)
      .createQueryBuilder('decision')
      .select([
        'decision.id',
        'decision.entrada',
        'decision.respuesta',
        'decision.idTramitePaso',
      ])
      .where('decision.idTramitePaso = :idTramitePaso', { idTramitePaso })
      .getOne()
  }

  async buscarPorId(idDecision: string, transaccion?: EntityManager) {
    return await (transaccion ?? this.dataSource)
      .getRepository(Decision)
      .createQueryBuilder('decision')
      .where('decision.id = :id', { id: idDecision })
      .select([
        'decision.id',
        'decision.entrada',
        'decision.respuesta',
        'decision.idTramitePaso',
      ])
      .getOne()
  }

  async runTransaction<T>(
    op: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.manager.transaction<T>(op)
  }
}
