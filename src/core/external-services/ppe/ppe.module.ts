import { Module } from '@nestjs/common'
import { PPEService } from './ppe.service'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'
import { PPEController } from './ppe.controller'
import { JwtService } from '@nestjs/jwt'

@Module({
  controllers: [PPEController],
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('PPE_URL'),
      }),
    }),
  ],
  providers: [PPEService, ConfigService, JwtService],
  exports: [PPEService],
})
export class PPEModule {}
