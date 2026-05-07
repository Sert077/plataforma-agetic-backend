import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'

import { IOPRepository } from '../iop.repository'
import { SegipService } from './segip.service'
import { IOPService } from '../iop.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('IOP_SEGIP_URL'),
        headers: {
          authorization: `Bearer ${configService.get('IOP_SEGIP_TOKEN')}`,
        },
      }),
    }),
  ],
  providers: [SegipService, IOPService, IOPRepository],
  exports: [SegipService],
})
export class SegipModule {}
