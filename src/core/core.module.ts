import { Module } from '@nestjs/common'
import { AuthenticationModule } from './authentication/authentication.module'
import { AuthorizationModule } from './authorization/authorization.module'
import { ConfigCoreModule } from './config/config.module'
import { ExternalServicesModule } from './external-services/external.module'
import { SecurityModule } from './security/security.module'
import { CronModule } from './cron/cron.module'

@Module({
  imports: [
    ConfigCoreModule,
    ExternalServicesModule,
    AuthorizationModule,
    AuthenticationModule,
    SecurityModule,
    CronModule,
  ],
  exports: [ExternalServicesModule],
})
export class CoreModule {}
