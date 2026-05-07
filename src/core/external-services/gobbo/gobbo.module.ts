import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'

import { GobBoService } from './gobbo.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('IOP_GOBBO_URL'),
        headers: {
          authorization: `Bearer ${configService.get('IOP_GOBBO_TOKEN')}`,
        },
      }),
    }),
  ],
  providers: [GobBoService, ConfigService],
  exports: [GobBoService],
})
export class GobBoModule {}
