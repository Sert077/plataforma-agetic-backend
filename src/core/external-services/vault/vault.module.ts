import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { VaultService } from './vault.service'
import { BrokerModule } from '../broker/broker.module'

@Module({
  controllers: [],
  providers: [VaultService],
  imports: [BrokerModule, ConfigModule],
  exports: [VaultService],
})
export class VaultModule {}
