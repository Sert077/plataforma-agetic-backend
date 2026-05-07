import { LoggerService } from '@/core/logger'
import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { Request } from 'express'
import { TextService } from '@/common/lib/text.service'
import { RedisService } from '@/core/external-services/redis/redis.service'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  protected logger = LoggerService.getInstance()

  constructor(
    private configService: ConfigService,
    private readonly redisService: RedisService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
      passReqToCallback: true,
    })
  }

  async validate(req: Request, payload: PayloadType): Promise<PassportUser> {
    const hashToken = await TextService.hashing(
      req.headers?.authorization as string
    )
    const cachedHash = await this.redisService.get(hashToken)
    if (!cachedHash) throw new UnauthorizedException()

    return {
      id: payload.id,
      roles: payload.roles,
      idRol: payload.idRol,
      rol: payload.rol,
      idEntidad: payload.idEntidad,
      entidad: payload.entidad,
      exp: payload.exp,
      iat: payload.iat,
    }
  }
}
