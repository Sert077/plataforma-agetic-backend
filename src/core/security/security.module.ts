import { Module } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import { CredentialCommand } from './command/credential.command'

@Module({
  providers: [JwtService, ConfigService, CredentialCommand],
  imports: [],
  exports: [],
  controllers: [],
})
export class SecurityModule {}
