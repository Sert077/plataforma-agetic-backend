import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import dotenv from 'dotenv'
import dayjs from 'dayjs'
import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'

import { RefreshTokensRepository } from '../repository/refreshTokens.repository'
import { RedisService } from '@/core/external-services/redis/redis.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { Messages } from '@/common/constants/response-messages'
import { TextService } from '@/common/lib/text.service'
import { TokenDto } from '../dto/index.dto'
import { BaseService } from '@/common/base'
import { Process, Processor } from '@nestjs/bull'

dotenv.config()

@Injectable()
@Processor(`${process.env.CRON_QUEUE}`)
export class RefreshTokensService extends BaseService {
  constructor(
    @Inject(RefreshTokensRepository)
    private refreshTokensRepository: RefreshTokensRepository,
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService
  ) {
    super()
  }

  create(grantId: string) {
    const ttl = parseInt(
      this.configService.get('REFRESH_TOKEN_EXPIRES_IN') || '3600000',
      10
    )
    const currentDate = new Date()
    return this.refreshTokensRepository.crear({
      id: TextService.generateNanoId(),
      grantId,
      iat: currentDate,
      expiresAt: new Date(currentDate.getTime() + ttl),
      isRevoked: false,
      data: {},
    })
  }

  async createAccessToken(refreshTokenId: string, datos: TokenDto) {
    const refreshToken =
      await this.refreshTokensRepository.findById(refreshTokenId)

    if (!refreshToken) {
      throw new NotFoundException(Messages.EXCEPTION_REFRESH_TOKEN_NOT_FOUND)
    }

    if (!dayjs().isBefore(dayjs(refreshToken.expiresAt))) {
      throw new UnauthorizedException(Messages.EXCEPTION_REFRESH_TOKEN_EXPIRED)
    }

    // usuario
    const usuario = await this.usuarioService.buscarUsuarioId(
      refreshToken.grantId
    )

    const roles = usuario.roles.map((rol) => rol.rol)

    try {
      this.jwtService.verify(datos.token, {
        secret: this.configService.get('JWT_SECRET'),
      })
    } catch (err) {
      if (err.name === 'JsonWebTokenError') {
        this.logger.error(err)
        // handle expired token
        throw new UnauthorizedException(Messages.EXCEPTION_UNAUTHORIZED)
      }
    }

    const decode = this.jwtService.decode(datos.token)

    if (!decode) {
      throw new NotFoundException(Messages.EXCEPTION_NOT_FOUND)
    }

    const rol = this.usuarioService.obtenerRolActual(
      usuario.roles,
      decode['idRol']
    )

    const { entidad } = await this.usuarioService.obtenerEntidadPorUsuarioRol(
      usuario.id,
      rol.idRol
    )

    const payload: PayloadType = {
      id: usuario.id,
      roles,
      idRol: rol.idRol,
      rol: rol.rol,
      idEntidad: entidad ? entidad.id : null,
      entidad: entidad ? entidad.nombre : 'Sin entidad',
    }
    const data = {
      access_token: this.jwtService.sign(payload),
      ...usuario,
      idRol: rol.idRol,
      rol: rol.rol,
    }

    await this.redisService.set(
      await TextService.hashing('Bearer ' + data.access_token),
      'true',
      (this.configService.get<number>('JWT_EXPIRES_IN') || 300000) / 1000
    )

    const rft = parseInt(
      this.configService.get('REFRESH_TOKEN_ROTATE_IN') || '0',
      10
    )

    // crear rotación de refresh token
    const sigueVigente = dayjs(refreshToken.expiresAt).diff(dayjs()) < rft

    if (!sigueVigente) {
      return {
        data,
        refresh_token: null,
      }
    }

    const newRefreshToken = await this.create(refreshToken.grantId)
    return {
      data,
      refresh_token: { id: newRefreshToken.id },
    }
  }

  async removeByid(id: string) {
    const refreshToken = await this.refreshTokensRepository.findById(id)
    if (!refreshToken) {
      return {}
    }
    return this.refreshTokensRepository.eliminar(refreshToken.id)
  }

  @Process(`${process.env.CRON_REFRESH_TOKEN_NAME}`)
  eliminarCaducos() {
    return this.refreshTokensRepository.eliminarTokensCaducos()
  }
}
