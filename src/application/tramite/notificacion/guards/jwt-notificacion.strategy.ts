import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { TramitePasoService } from '../../service/tramite-paso.service'
import { TramiteCertificacionService } from '../../service/tramite-certificacion.service'
import dotenv from 'dotenv'

dotenv.config()

@Injectable()
export class JwtNotificacionStrategy extends PassportStrategy(
  Strategy,
  'jwt-notificacion'
) {
  constructor(
    private readonly tramiteCertificacionService: TramiteCertificacionService,
    private readonly tramitePasoService: TramitePasoService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
    })
  }

  async validate(payload: any) {
    const { idTramiteCertificacion, idTramitePaso } = payload

    const tramiteCertificacion =
      await this.tramiteCertificacionService.obtenerPorId(
        idTramiteCertificacion
      )
    if (!tramiteCertificacion) {
      throw new UnauthorizedException('trámite certificación no válido')
    }

    const paso = await this.tramitePasoService.buscarPorId(idTramitePaso)
    if (!paso) {
      throw new UnauthorizedException('trámite paso no válido')
    }

    return payload
  }
}
