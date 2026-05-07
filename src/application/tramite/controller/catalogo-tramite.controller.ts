import { Controller, Get, Post, Body, Req, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger'

import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { CatalogoTramiteService } from '../service/catalogo-tramite.service'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { HabilitarTramiteDto } from '../dto/catalogo-tramite.dto'
import { BaseController } from '../../../common/base'

@ApiTags('Catálogo de Trámite')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('catalogo-tramites')
export class CatalogoTramiteController extends BaseController {
  constructor(private readonly catalogoTramiteService: CatalogoTramiteService) {
    super()
  }

  @ApiOperation({
    summary: 'Sincroniza los trámites y categorías de Gob.bo',
  })
  @Post('/sincronizarTramitesCategorias')
  @SesionAdministradorUnidad()
  async sincronizarTramitesCategorias(@Req() req: Request) {
    const resultado = await this.catalogoTramiteService.sincronizarTramites2(
      this.getSesionEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Sincroniza los trámites de Gob.bo',
  })
  @Post('/sincronizar')
  @SesionAdministradorUnidad()
  async sincronizarTramites(@Req() req: Request) {
    const resultado = await this.catalogoTramiteService.sincronizarTramites(
      this.getSesionEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Lista los trámites sincronizados',
  })
  @Get()
  @SesionAdministradorUnidad()
  async listar(@Req() req: Request) {
    const resultado = await this.catalogoTramiteService.listaSimple(
      this.getSesionEntidad(req)
    )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Habilita una o mas trámites',
  })
  @ApiBody({
    type: HabilitarTramiteDto,
  })
  @Post('/habilitar')
  @SesionAdministradorUnidad()
  async habilitar(@Req() req: Request, @Body() body: HabilitarTramiteDto) {
    const resultado = await this.catalogoTramiteService.habilitar(
      body,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }
}
