import { JwtService } from '@nestjs/jwt'
import { LoggerService } from './../../../core/logger/classes/LoggerService'
import { Command, CommandRunner } from 'nest-commander'
import { ConfigService } from '@nestjs/config'
import { randomBytes } from 'crypto'

@Command({
  name: 'token',
  description: 'Token para notificaciones',
})
export class CredentialCommand extends CommandRunner {
  protected logger = LoggerService.getInstance()

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {
    super()
  }

  async run(): Promise<void> {
    const jti = randomBytes(16).toString('hex')
    const payload = { jti }
    const token = await this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
    })

    this.logger.info(`token JWT: ${token}`)
  }
}
