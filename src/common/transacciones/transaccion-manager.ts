import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'

@Injectable()
export class TransaccionManager {
  constructor(private readonly dataSource: DataSource) {}

  async run<T>(
    operation: (transaccion: EntityManager) => Promise<T>
  ): Promise<T> {
    return await this.dataSource.transaction(operation)
  }
}
