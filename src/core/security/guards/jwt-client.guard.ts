import { LoggerService } from '../../../core/logger'
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Request } from 'express'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class JwtClientGuard implements CanActivate {
  protected logger = LoggerService.getInstance()

  constructor(
    private configService: ConfigService,
    private jwtService: JwtService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const request = context.switchToHttp().getRequest()

      const token = this.extractTokenFromHeader(request)
      if (!token) {
        throw new UnauthorizedException()
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get('JWT_SECRET'),
      })
      this.logger.info(payload)
    } catch (error) {
      this.logger.error(error)
      throw error
    }

    return true
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? []
    return type === 'Bearer' ? token : type
  }
}
