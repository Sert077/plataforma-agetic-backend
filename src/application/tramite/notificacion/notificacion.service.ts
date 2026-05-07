import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'

@Injectable()
export class NotificacionService {
  constructor(private readonly jwtService: JwtService) {}

  generarToken(
    payload: {
      idTramiteCertificacion: string
      idTramitePaso: string
    },
    expiracion: number
  ): string {
    return this.jwtService.sign(payload, {
      expiresIn: `${expiracion}d`, // expiracion en dias
    })
  }
}
