import { Module } from '@nestjs/common'
import { HttpModule } from '@nestjs/axios'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { QRService } from './qr.service'
import { RedisModule } from '../redis/redis.module'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('QR_SERVICE_URL'),
        headers: {
          authorization: `Bearer ${configService.get('QR_SERVICE_TOKEN')}`,
          'Content-Type': 'application/json',
        },
      }),
    }),
    RedisModule,
  ],
  providers: [QRService],
  exports: [QRService],
})
export class QRModule {}
