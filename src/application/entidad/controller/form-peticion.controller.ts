import { BaseController } from '@/common/base'
import { ParamUuidDto } from '@/common/dto/params-uuid.dto'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger'
import { FormPeticionService } from '../service/form-peticion.service'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { PeticionAccionDto, PeticionOpcionesDto } from '../dtos'

@ApiTags('Formulario peticiones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('form-peticiones')
export class FormPeticionController extends BaseController {
  constructor(private readonly formPeticionService: FormPeticionService) {
    super()
  }

  @ApiOperation({
    summary:
      'Obtiene opciones dinámicas de servicios externos para el formulario',
  })
  @ApiParam({ name: 'id', type: ParamUuidDto })
  @ApiBody({ type: PeticionOpcionesDto })
  @Post(':id/opciones')
  async listar(
    @Param() params: ParamUuidDto,
    @Body() request: PeticionOpcionesDto
  ) {
    const { id: idPeticion } = params
    const resultado = await this.formPeticionService.obtenerOpcionesDinamicas(
      idPeticion,
      request
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary:
      'Ejecuta acciones dinámicas del formulario: contrastación y llenado',
  })
  @ApiParam({ name: 'id', type: ParamUuidDto })
  @ApiBody({ type: PeticionAccionDto })
  @Post(':id/ejecutar')
  async ejecutarAccion(
    @Param() params: ParamUuidDto,
    @Body() request: PeticionAccionDto,
    @Req() req: Request
  ) {
    const { id: idPeticion } = params
    const usuarioAuditoria = this.getUser(req)
    const resultado = await this.formPeticionService.ejecutarAccionDinamica(
      idPeticion,
      request,
      usuarioAuditoria
    )
    return this.success(resultado)
  }
}
