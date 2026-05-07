import {
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Request } from 'express'

import { BaseController } from '@/common/base'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { FiltroPlantillaDto } from '../dto/plantilla.dto'
import { PlantillaService } from '../service/plantilla.service'
import { ParamUuidDto } from '@/common/dto/params-uuid.dto'
import { PlantillaEstado } from '../constant'

@ApiTags('Plantillas')
@ApiBearerAuth()
@Controller('plantillas')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class PlantillaController extends BaseController {
  constructor(private readonly plantillaService: PlantillaService) {
    super()
  }

  @ApiOperation({ summary: 'Lista las plantillas' })
  @Get()
  async listar(@Req() req: Request, @Query() paginacion: FiltroPlantillaDto) {
    const idEntidad = this.getEntidadObligatoria(req)
    const resultado = await this.plantillaService.listarPorIdEntidad(
      idEntidad,
      paginacion
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({ summary: 'Obtiene una plantilla por su id' })
  @Get('/:id')
  async obtenerPorId(@Req() req: Request, @Param() params: ParamUuidDto) {
    const { id } = params
    const result = await this.plantillaService.buscarPorId(id)
    return this.success(result.nodo)
  }

  @ApiOperation({ summary: 'Inactivar una plantilla' })
  @Patch('/:id/inactivacion')
  async inactivar(@Req() req: Request, @Param() params: ParamUuidDto) {
    const { id } = params
    const session = this.getSesionEntidad(req)
    const result = await this.plantillaService.actualizar(
      id,
      { estado: PlantillaEstado.INACTIVE },
      session
    )
    return this.successUpdate(result)
  }
}
