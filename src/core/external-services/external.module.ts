import { Module } from '@nestjs/common'

import { ReporteadorModule } from './reporteador/reporteador.module'
import { MensajeriaModule } from './mensajeria/mensajeria.module'
import { MinIOClient } from './minio-client/minio-client.module'
import { VaultModule } from './vault/vault.module'
import { GobBoModule } from './gobbo/gobbo.module'
import { RedisModule } from './redis/redis.module'
import { IopModule } from './iop/iop.module'
import { PPEModule } from './ppe/ppe.module'
import { AprobacionCDModule } from './aprobacionCD/aprobacionCD.module'

@Module({
  imports: [
    ReporteadorModule,
    MensajeriaModule,
    VaultModule,
    GobBoModule,
    MinIOClient,
    RedisModule,
    IopModule,
    PPEModule,
    AprobacionCDModule,
  ],
  providers: [],
  exports: [
    ReporteadorModule,
    MensajeriaModule,
    VaultModule,
    GobBoModule,
    MinIOClient,
    RedisModule,
    IopModule,
    PPEModule,
  ],
})
export class ExternalServicesModule {}
