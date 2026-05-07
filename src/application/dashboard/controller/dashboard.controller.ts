import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger'
import { PaginacionTramiteDto } from '@/application/tramite/dto/params-id.dto'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { DashboardService } from '../service/dashboard.service'
import { BaseController } from '@/common/base'
import { DashboardDto } from '../dto'
import { Request } from 'express'

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController extends BaseController {
  constructor(private readonly dashboardService: DashboardService) {
    super()
  }

  @ApiOperation({
    summary: 'Listar componentes del dashboard',
  })
  @ApiQuery({ type: PaginacionTramiteDto })
  @Get('/listar')
  async listar(
    @Query() paginacionQueryDto: PaginacionTramiteDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const resultado = await this.dashboardService.listar(
      paginacionQueryDto,
      session
    )
    return this.success(resultado)
  }

  @UseGuards(CasbinGuard)
  @ApiOperation({
    summary:
      'Listar información del dashboard para el administrador de unidad y administrador de entidad',
  })
  @ApiQuery({ type: DashboardDto })
  @Get('/entidad')
  async listarParaAdminEntidad(
    @Query() dashboardDto: DashboardDto,
    @Req() req: Request
  ) {
    const entidad = this.getEntidadObligatoria(req)

    const resultado = await this.dashboardService.obtenerDatosEntidad(
      entidad,
      dashboardDto.fecha
    )
    return this.success(resultado)
  }

  @UseGuards(CasbinGuard)
  @ApiOperation({
    summary: 'Lista información del dashboard para el operador',
  })
  @ApiQuery({ type: DashboardDto })
  @Get('/operador')
  async obtenerDatosOperador(
    @Query() dashboardDto: DashboardDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const entidad = this.getEntidadObligatoria(req)

    const resultado = await this.dashboardService.obtenerDatosOperador(
      entidad,
      session,
      dashboardDto.fecha
    )
    return this.success(resultado)
  }

  @UseGuards(CasbinGuard)
  @ApiOperation({
    summary: 'Lista información del dashboard para el supervisor',
  })
  @ApiQuery({ type: DashboardDto })
  @Get('/supervisor')
  async obtenerDatosSupervisor(
    @Query() dashboardDto: DashboardDto,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const entidad = this.getEntidadObligatoria(req)

    const resultado = await this.dashboardService.obtenerDatosSupervisor(
      entidad,
      usuarioAuditoria,
      dashboardDto.fecha
    )
    return this.success(resultado)
  }
}
