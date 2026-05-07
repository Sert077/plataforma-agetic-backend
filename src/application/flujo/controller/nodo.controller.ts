import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger'
import { Request } from 'express'
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'

import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { CrearNodoDto, ParamUuidNodoDto } from '../dto/nodo.dto'
import { ParamUuidDto } from '@/common/dto/params-uuid.dto'
import { NodoService } from '../service/nodo.service'
import { ParamUuidFlujoDto } from '../dto/flujo.dto'
import { BaseController } from '@/common/base'
import { ActualizarNodoFormularioDto } from '../dto/nodo-formulario.dto'
import { ActualizarNodoCertificadoDto } from '../dto/nodo-certificado.dto'
import {
  ActualizarNodoIopCifradoDto,
  ActualizarNodoIopDto,
} from '../dto/nodo-iop.dto'
import { ActualizarNodoCondicionDto } from '../dto/nodo-condicion.dto'
import { ActualizarNodoPpeDto } from '../dto/nodo-ppe.dto'
import { ActualizarNodoInicioDto } from '../dto/nodo-inicio.dto'
import { ActualizarNodoFinDto } from '../dto/nodo-fin.dto'
import { DtoNodoPipe } from '../pipe/dto-nodo.pipe'
import { ActualizarNodoMensajeriaDto } from '../dto/nodo-mensajeria.dto'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { ActualizarNodoTareaDto } from '../dto/nodo-tarea.dto'
import { ActualizarNodoDerivadorDto } from '../dto/nodo-derivador.dto'

@ApiTags('Nodos')
@ApiBearerAuth()
@Controller('nodos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class NodoController extends BaseController {
  constructor(private readonly nodoService: NodoService) {
    super()
  }

  @ApiOperation({ summary: 'Listar todos los nodos y conexiones de un flujo' })
  @ApiParam(ParamUuidFlujoDto)
  @Get(':idFlujo')
  async listar(@Req() req: Request, @Param() params: ParamUuidFlujoDto) {
    const { idFlujo } = params
    const idEntidad = this.getEntidad(req)
    const resultado = await this.nodoService.listar(idEntidad, idFlujo)
    return this.successList(resultado)
  }

  @ApiOperation({ summary: 'Obtiene la configuración del nodo' })
  @ApiParam({ name: 'params', type: ParamUuidNodoDto })
  @Get(':idNodo/configuracion')
  async obtenerNodo(@Req() req: Request, @Param() params: ParamUuidNodoDto) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.nodoService.obtenerNodo(
      idEntidad,
      params.idNodo
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Inactivar un nodo' })
  @Patch(':id/inactivacion')
  async inactivar(@Req() req: Request, @Param() params: ParamUuidDto) {
    const { id } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.nodoService.inactivar(id, usuarioAuditoria)
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Crear un nuevo nodo' })
  @ApiParam(ParamUuidFlujoDto)
  @ApiBody({ type: CrearNodoDto })
  @Post(':idFlujo')
  async crear(
    @Req() req: Request,
    @Param() params: ParamUuidFlujoDto,
    @Body() nodoDto: CrearNodoDto
  ) {
    const { idFlujo } = params
    const usuarioAuditoria = this.getUser(req)
    const result = await this.nodoService.crear(
      idFlujo,
      nodoDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Actualiza la configuración del nodo' })
  @ApiParam(ParamUuidNodoDto)
  @ApiBody({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(ActualizarNodoInicioDto) },
        { $ref: getSchemaPath(ActualizarNodoFinDto) },
        { $ref: getSchemaPath(ActualizarNodoFormularioDto) },
        { $ref: getSchemaPath(ActualizarNodoCertificadoDto) },
        { $ref: getSchemaPath(ActualizarNodoIopDto) },
        { $ref: getSchemaPath(ActualizarNodoIopCifradoDto) },
        { $ref: getSchemaPath(ActualizarNodoCondicionDto) },
        { $ref: getSchemaPath(ActualizarNodoPpeDto) },
        { $ref: getSchemaPath(ActualizarNodoTareaDto) },
        { $ref: getSchemaPath(ActualizarNodoDerivadorDto) },
      ],
    },
    description:
      'El objeto puede ser de diferentes tipos de acuerdo al tipo de nodo a actualizar',
  })
  @Patch(':idNodo')
  async actualizar(
    @Req() req: Request,
    @Param() params: ParamUuidNodoDto,
    @Body(new DtoNodoPipe())
    actualizarNodoDto:
      | ActualizarNodoInicioDto
      | ActualizarNodoFinDto
      | ActualizarNodoFormularioDto
      | ActualizarNodoCertificadoDto
      | ActualizarNodoIopDto
      | ActualizarNodoIopCifradoDto
      | ActualizarNodoCondicionDto
      | ActualizarNodoPpeDto
      | ActualizarNodoMensajeriaDto
      | ActualizarNodoTareaDto
      | ActualizarNodoDerivadorDto
  ) {
    const sesion = this.getSesionEntidad(req)

    const resultado = await this.nodoService.actualizar(
      params.idNodo,
      actualizarNodoDto,
      sesion
    )
    return this.successUpdate(resultado)
  }
}
