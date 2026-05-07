import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger'
import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common'

import { SesionAdministradorPlataforma } from '@/common/decorators/sesion.decorator'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { CatalogoEntidadService } from '../service/catalogo-entidad.service'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { BaseController } from '../../../common/base'
import { IdsCatalogoEntidadDto } from '../dtos'

@ApiTags('Catálogo de entidades')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('catalogo-entidades')
export class CatalogoEntidadController extends BaseController {
  constructor(private readonly catalogoEntidadService: CatalogoEntidadService) {
    super()
  }

  @ApiOperation({
    summary: 'Sincroniza las entidades de Gob.bo',
  })
  @Post('/sincronizar')
  @SesionAdministradorPlataforma()
  async sincronizarEntidades(@Req() req: Request) {
    const resultado = await this.catalogoEntidadService.sincronizarEntidades(
      this.getUser(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Lista las entidades habilitadas',
  })
  @ApiQuery({
    type: PaginacionQueryDto,
  })
  @Get()
  @SesionAdministradorPlataforma()
  async listar(
    @Query() filtroEntidadDto: PaginacionQueryDto,
    @Req() req: Request
  ) {
    this.getNombreRol(req)
    const resultado = await this.catalogoEntidadService.listar(filtroEntidadDto)
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Habilita una o más entidades',
  })
  @ApiBody({
    type: IdsCatalogoEntidadDto,
  })
  @Post('/habilitar')
  @SesionAdministradorPlataforma()
  async habilitar(@Req() req: Request, @Body() body: IdsCatalogoEntidadDto) {
    const resultado = await this.catalogoEntidadService.habilitar(
      body.ids,
      this.getUser(req)
    )
    return this.successCreate(resultado)
  }
}
