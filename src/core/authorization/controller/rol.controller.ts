import { Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common'
import { RolService } from '../service/rol.service'
import { BaseController } from '@/common/base'
import { CasbinGuard } from '../guards/casbin.guard'
import { ParamIdDto } from '@/common/dto/params-id.dto'
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger'
import { Request } from 'express'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('autorizacion/roles')
export class RolController extends BaseController {
  constructor(private rolService: RolService) {
    super()
  }

  @ApiOperation({ summary: 'API para obtener el listado de Roles' })
  @Get()
  async listar(@Req() req: Request) {
    const idRol = this.getRol(req)
    const result = await this.rolService.listar(idRol)
    return this.successList(result)
  }

  @ApiOperation({ summary: 'API para activar un rol' })
  @ApiProperty({
    type: ParamIdDto,
  })
  @Patch('/:id/activacion')
  async activar(@Req() req: Request, @Param() params: ParamIdDto) {
    const { id: idRol } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.rolService.activar(idRol, usuarioAuditoria)
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'API para inactivar un rol' })
  @ApiProperty({
    type: ParamIdDto,
  })
  @Patch('/:id/inactivacion')
  async inactivar(@Req() req: Request, @Param() params: ParamIdDto) {
    const { id: idRol } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.rolService.inactivar(idRol, usuarioAuditoria)
    return this.successUpdate(result)
  }
}
