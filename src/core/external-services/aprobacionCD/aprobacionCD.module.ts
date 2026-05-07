import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { AprobacionCDService } from './aprobacionCD.service'
import { AprobacionCDController } from './aprobacionCD.controller'
import { JwtService } from '@nestjs/jwt'

@Module({
  controllers: [AprobacionCDController],
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('IOP_APROBACIONES_URL'),
        headers: {
          Authorization: `Bearer ${configService.get(
            'IOP_APROBACIONES_TOKEN'
          )}`,
          'Content-Type': 'application/json',
        },
      }),
    }),
  ],
  providers: [AprobacionCDService, ConfigService, JwtService],
  exports: [AprobacionCDService],
})
export class AprobacionCDModule {}
