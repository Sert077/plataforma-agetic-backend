import { Module } from '@nestjs/common'
import { HttpModule } from '@nestjs/axios'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ReporteadorServicePDF } from './reporteador.service'

@Module({
  imports: [
    ConfigModule,
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_REPORTEADOR'),
      }),
    }),
  ],
  providers: [ReporteadorServicePDF],
  exports: [ReporteadorServicePDF],
})
export class ReporteadorModule {}
