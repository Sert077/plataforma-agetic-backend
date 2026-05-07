import { BaseController } from '@/common/base'
import { Controller, Get, Param } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { CodigoTransaccionDto } from '../dto/tramite-certificacion.dto'
import { TramiteCertificacionService } from '../service/tramite-certificacion.service'

@ApiTags('Trámite archivo')
@Controller('tramite-archivo')
export class TramiteArchivoController extends BaseController {
  constructor(
    private readonly tramiteCertificacionService: TramiteCertificacionService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'Obtener certificado por código de transacción qr',
  })
  @Get(':codigoTransaccion')
  async obtenerCertificadoPorCodigoTransaccion(
    @Param() params: CodigoTransaccionDto
  ) {
    const { codigoTransaccion } = params
    const resultado =
      await this.tramiteCertificacionService.obtenerCertificadoPorCodigoTransaccion(
        codigoTransaccion
      )
    return this.success(resultado)
  }
}
