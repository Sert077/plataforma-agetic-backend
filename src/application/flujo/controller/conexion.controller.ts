import { BaseController } from '@/common/base'
import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger'
import { ConexionService } from '../service/conexion.service'
import { Request } from 'express'
import { ParamUuidNodoDto } from '../dto/nodo.dto'
import { CrearConexionDto } from '../dto/conexion.dto'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { ParamUuidDto } from '@/common/dto/params-uuid.dto'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'

@ApiTags('conexiones')
@ApiBearerAuth()
@Controller('conexiones')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class ConexionController extends BaseController {
  constructor(private readonly conexionService: ConexionService) {
    super()
  }

  @ApiOperation({ summary: 'Crear una nueva conexión' })
  @ApiParam(ParamUuidNodoDto)
  @ApiBody({ type: CrearConexionDto })
  @Post(':idNodo')
  async crear(
    @Req() req: Request,
    @Param() params: ParamUuidNodoDto,
    @Body() conexionDto: CrearConexionDto
  ) {
    const { idNodo } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.conexionService.crear(
      idNodo,
      conexionDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Inactiva una conexión' })
  @ApiParam(ParamUuidDto)
  @Patch(':id/inactivacion')
  async inactivar(@Req() req: Request, @Param() params: ParamUuidDto) {
    const { id } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.conexionService.inactivar(id, usuarioAuditoria)
    return this.successUpdate(result)
  }
}
