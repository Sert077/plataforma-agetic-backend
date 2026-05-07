import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import {
  Controller,
  Get,
  Header,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ReporteService } from '../service/reporte.service'
import { BaseController } from '@/common/base'
import { Request } from 'express'
import { ReporteDto } from '../dto/reporte.dto'

@ApiTags('Reporte')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('reporte')
export class ReporteController extends BaseController {
  constructor(private readonly reporteService: ReporteService) {
    super()
  }

  @ApiOperation({
    summary: 'Obtiene un reporte según el rol del usuario',
  })
  @ApiQuery({ type: ReporteDto })
  @Get()
  async obtenerReporte(@Req() req: Request, @Query() reporteDto: ReporteDto) {
    const sesion = this.getSesion(req)
    const resultado = await this.reporteService.obtenerReporte(
      sesion,
      reporteDto
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene fecha de refresco de los datos del reporte',
  })
  @Get('fecha-refresco')
  async obtenerFechaRefresco() {
    const resultado = await this.reporteService.obtenerFechaRefresco()
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene reporte según sección en formato csv',
  })
  @Get('csv/:tipo')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="reporte.csv"')
  async reporteCsv(
    @Req() req: Request,
    @Query() reporteDto: ReporteDto,
    @Param('tipo') tipo: string
  ) {
    const sesion = this.getSesion(req)
    const resultado = await this.reporteService.reporteCsv(
      sesion,
      reporteDto,
      tipo
    )
    return this.success(resultado)
  }
}
