import { Module } from '@nestjs/common'
import { GatewayEvents } from './gateway.events'
import { socktService } from './service/socket.service'
import { ConfigModule, ConfigService } from '@nestjs/config'

@Module({
  imports: [ConfigModule],
  providers: [GatewayEvents, socktService, ConfigService],
  exports: [GatewayEvents, socktService],
})
export class EventsModule {}
