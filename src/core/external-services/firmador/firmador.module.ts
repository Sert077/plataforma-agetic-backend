import { Module } from '@nestjs/common'
import { HttpModule } from '@nestjs/axios'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { FirmadorService } from './firmador.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('FIRMADOR_URL'),
      }),
    }),
  ],
  providers: [FirmadorService],
  exports: [FirmadorService],
})
export class FirmadorModule {}
