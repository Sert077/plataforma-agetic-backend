import { Request, Response } from 'express'
import { Issuer } from 'openid-client'
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common'

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { RedisService } from '@/core/external-services/redis/redis.service'
import { AuthenticationService } from '../service/authentication.service'
import { RefreshTokensService } from '../service/refreshTokens.service'
import { CookieService } from '@/common/lib/cookie.service'
import { OidcAuthGuard } from '../guards/oidc-auth.guard'
import { CambioRolDto } from '../dto/index.dto'
import { TextService } from '@/common/lib/text.service'
import { JwtAuthGuard } from '../guards/jwt-auth.guard'
import { ConfigService } from '@nestjs/config'
import { BaseController } from '@/common/base'

@Controller()
@ApiTags('Autenticación')
export class AuthenticationController extends BaseController {
  constructor(
    private autenticacionService: AuthenticationService,
    private refreshTokensService: RefreshTokensService,
    private readonly redisService: RedisService,
    @Inject(ConfigService) private configService: ConfigService
  ) {
    super()
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('cambiarRol')
  async changeRol(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CambioRolDto
  ) {
    const token = this.getToken(req)

    if (!req.user) {
      throw new BadRequestException(
        `Es necesario que esté autenticado para consumir este recurso.`
      )
    }
    const result = await this.autenticacionService.cambiarRol(req.user, body)

    const refreshToken = result.refresh_token.id

    await this.redisService.del(await TextService.hashing('Bearer ' + token))

    return res
      .cookie(
        this.configService.get('REFRESH_TOKEN_NAME') || '',
        refreshToken,
        CookieService.makeConfig(this.configService)
      )
      .status(200)
      .send({ finalizado: true, mensaje: 'ok', datos: result.data })
  }

  @ApiOperation({ summary: 'API para autenticación con ciudadania digital' })
  @UseGuards(OidcAuthGuard)
  @Get('ciudadania-auth')
  async loginCiudadania() {
    //
  }

  @ApiOperation({ summary: 'API para autorización con ciudadania digital' })
  @UseGuards(OidcAuthGuard)
  @Get('ciudadania-autorizar')
  async loginCiudadaniaCallback(@Req() req: Request, @Res() res: Response) {
    if (!req.user) {
      return res.status(200).json({})
    }

    const user = req.user
    if (user.error) {
      return await this.logoutCiudadania(req, res, user.error)
    }

    try {
      const result = await this.autenticacionService.autenticarOidc(req.user)

      const refreshToken = result.refresh_token.id

      return res
        .cookie(
          this.configService.get('REFRESH_TOKEN_NAME') || '',
          refreshToken,
          CookieService.makeConfig(this.configService)
        )
        .status(200)
        .json({
          access_token: result.data.access_token,
        })
    } catch (error) {
      this.logger.error('[ciudadania-autorizar] Error en autenticación ', error)
      await this.logoutCiudadania(req, res, error.message)
    }
  }

  @ApiOperation({ summary: 'API para logout digital' })
  @ApiBearerAuth()
  @Get('logout')
  async salirCiudadania(@Req() req: Request, @Res() res: Response) {
    await this.logoutCiudadania(req, res)
  }

  async logoutCiudadania(
    @Req() req: Request,
    @Res() res: Response,
    mensaje = ''
  ) {
    const token = this.getToken(req)
    const jid = req.cookies.jid || ''
    if (jid) {
      await this.refreshTokensService.removeByid(jid)
    }

    const idToken =
      req.user?.tokenSet?.id_token ||
      req.session?.passport?.user?.tokenSet?.id_token ||
      null

    req.session.destroy(() => ({}))
    const issuer = await Issuer.discover(
      this.configService.get('OIDC_ISSUER') || ''
    )
    const urlEndSession = issuer.metadata.end_session_endpoint

    res.clearCookie('connect.sid')
    res.clearCookie('jid', jid)
    const idUsuario = req.headers.authorization
      ? JSON.parse(
          Buffer.from(
            `${req.headers.authorization}`.split('.')[1],
            'base64'
          ).toString()
        ).id
      : null

    this.logger.audit('authentication', {
      mensaje: 'Salió del sistema',
      metadata: { usuario: idUsuario },
    })

    await this.redisService.del(await TextService.hashing('Bearer ' + token))

    // Ciudadanía v2
    if (!(urlEndSession && idToken)) {
      return res.status(200).json()
    }

    const urlResponse = new URL(urlEndSession)

    urlResponse.searchParams.append(
      'post_logout_redirect_uri',
      this.configService.get('OIDC_POST_LOGOUT_REDIRECT_URI') ?? ''
    )
    if (idToken) {
      urlResponse.searchParams.append('id_token_hint', idToken)
    }
    urlResponse.searchParams.append('mensaje', mensaje)

    return res.status(200).json({
      url: urlResponse.toString(),
    })
  }
}
