import { Controller, Get, Inject } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { BaseController } from '@/common/base'
import packageJson from '../package.json'
import dayjs from 'dayjs'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { UsuarioService } from './core/usuario/service/usuario.service'

@Controller()
@ApiTags('Estado')
export class AppController extends BaseController {
  constructor(
    @Inject(ConfigService) private configService: ConfigService,
    private usuarioService: UsuarioService
  ) {
    super()
  }

  @ApiOperation({ summary: 'API para obtener el estado de la aplicación' })
  @Get('/estado')
  async verificarEstado() {
    const now = dayjs()
    const existeUsuario = await this.usuarioService.existeUsuario()
    return {
      servicio: packageJson.name,
      version: packageJson.version,
      entorno: this.configService.get('NODE_ENV'),
      estado: 'Servicio funcionando correctamente',
      commit_sha: this.configService.get('CI_COMMIT_SHORT_SHA'),
      mensaje: this.configService.get('CI_COMMIT_MESSAGE'),
      branch: this.configService.get('CI_COMMIT_REF_NAME'),
      fecha: now.format('YYYY-MM-DD HH:mm:ss.SSS'),
      hora: now.valueOf(),
      configurado: existeUsuario,
    }
  }
}
