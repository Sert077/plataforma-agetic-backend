import { BaseController } from '@/common/base'
import { AprobacionCDService } from './aprobacionCD.service'
import { Body, Controller, Post, UseGuards } from '@nestjs/common'
import { NotificacionMultipleDto } from './dto/aprobacion.dto'
import { JwtClientGuard } from '@/core/security/guards/jwt-client.guard'
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'

@ApiTags('Aprobaciones CD3')
@Controller('aprobaciones')
export class AprobacionCDController extends BaseController {
  constructor(private aprobacionCDService: AprobacionCDService) {
    super()
  }

  @ApiOperation({ summary: 'Realiza la notificación de aprobación' })
  @ApiBody({ type: NotificacionMultipleDto })
  @UseGuards(JwtClientGuard)
  @Post('/notificacion')
  async notificacion(@Body() notificacionMultipleDto: NotificacionMultipleDto) {
    const result = await this.aprobacionCDService.notificar(
      notificacionMultipleDto
    )
    return this.success(result)
  }
}
