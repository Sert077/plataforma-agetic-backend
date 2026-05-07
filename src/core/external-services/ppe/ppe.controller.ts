import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common'
import { BaseController } from '../../../common/base'
import { PPEService } from './ppe.service'
import { NotificacionDto } from './dto/notificacion.dto'
import { ApiTags } from '@nestjs/swagger'
import { JwtClientGuard } from '@/core/security/guards/jwt-client.guard'

@ApiTags('PPE')
@Controller('ppe')
export class PPEController extends BaseController {
  constructor(private ppeServicio: PPEService) {
    super()
  }

  @UseGuards(JwtClientGuard)
  @Post('notificacion/:codigoSeguimiento')
  notificacion(
    @Param('codigoSeguimiento') codigoSeguimiento: string,
    @Body() notificacionDto: NotificacionDto
  ) {
    this.logger.info('-----ppe-----', { codigoSeguimiento })
    const result = this.ppeServicio.notificar(notificacionDto)
    return this.success(result)
  }
}
