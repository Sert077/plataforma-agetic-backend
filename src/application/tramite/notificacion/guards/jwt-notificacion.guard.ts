import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { AuthGuard } from '@nestjs/passport'
import { Request } from 'express'

@Injectable()
export class JwtNotificacionGuard extends AuthGuard('jwt-notificacion') {
  constructor(private readonly jwtService: JwtService) {
    super()
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>()

    try {
      if (!request.headers.authorization) {
        throw new ForbiddenException()
      }
      const result = await super.canActivate(context)
      const user = request['user']
      if (!user) {
        throw new UnauthorizedException()
      }

      return result as boolean
    } catch (err) {
      const mensage = err?.response?.message
      throw new UnauthorizedException(`Token inválido, ${mensage}`)
    }
  }
}
