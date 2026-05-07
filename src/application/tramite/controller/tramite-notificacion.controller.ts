import { BaseController } from '@/common/base'
import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common'
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'
import { JwtNotificacionGuard } from '../notificacion/guards/jwt-notificacion.guard'
import { Request } from 'express'
import { TramiteCertificacionService } from '../service/tramite-certificacion.service'

@ApiTags('Notificacion')
@Controller('notificacion')
export class TramiteNotificacionController extends BaseController {
  constructor(
    private readonly tramiteCertificacionService: TramiteCertificacionService
  ) {
    super()
  }

  @ApiOperation({ summary: 'Recibe la notificación del servicio asíncrono' })
  @ApiBody({ description: 'El cuerpo en el formato esperado' })
  @UseGuards(JwtNotificacionGuard)
  @Post()
  async notificacion(@Req() req: Request, @Body() bodyNotificacion: any) {
    const payload = req?.user
    const result = await this.tramiteCertificacionService.notificacionIop(
      payload,
      bodyNotificacion
    )

    return this.makeResponse(result, 'Notificación recibida')
  }
}
