import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger'
import { Request } from 'express'
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'

import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  CrearFormularioDto,
  FiltroFormularioDto,
  FiltroObjetoDto,
  FormularioDto,
  FormularioUuidDto,
  ObjetoUuidDto,
  PublicarFormularioDto,
  FormularioCodigoDto,
  ObjetoDtoDB,
} from '../dtos'
import { FormularioService } from '../service/formulario.service'
import { ObjetoService } from '../service/objeto.service'
import { CampoService } from '../service/campo.service'
import { BaseController } from '../../../common/base'
import { Transiciones } from '@/common/transitions/constants/constants'
import { MaterialIconService } from '../service/material-icon.service'
import { EstadoObjeto } from '../constants'
import { FormularioEstructuraDto } from '../dtos/formulario-estructura.dto'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'

@ApiTags('Formularios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('formularios')
export class FormularioController extends BaseController {
  constructor(
    private readonly formularioService: FormularioService,
    private readonly objetoService: ObjetoService,
    private readonly campoService: CampoService,
    private readonly materialIconService: MaterialIconService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'Crear nuevo formulario',
  })
  @ApiBody({ type: CrearFormularioDto })
  @Post()
  @SesionAdministradorUnidad()
  async crearFormulario(@Req() req: Request, @Body() body: CrearFormularioDto) {
    const resultado = await this.formularioService.crearFormulario(
      body,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene una lista simple de formularios',
  })
  @Get('/listar')
  @SesionAdministradorUnidad()
  async obtener(@Req() req: Request) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.formularioService.listaSimple(idEntidad)
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene una lista con filtros de formularios',
  })
  @ApiQuery({
    type: FiltroFormularioDto,
  })
  @Get()
  @SesionAdministradorUnidad()
  async obtenerFormularios(
    @Query() filtroFormularioDto: FiltroFormularioDto,
    @Req() req: Request
  ) {
    const resultado = await this.formularioService.listar(
      filtroFormularioDto,
      this.getSesionEntidad(req)
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Obtener formulario por id',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @Get(':idFormulario')
  @SesionAdministradorUnidad()
  async obtenerFormularioPorId(
    @Param() param: FormularioUuidDto,
    @Req() req: Request
  ) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.formularioService.obtenerPorId(
      idEntidad,
      param.idFormulario
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Actualizar formulario',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @ApiBody({ type: FormularioDto })
  @Patch('/:idFormulario')
  @SesionAdministradorUnidad()
  async actualizar(
    @Req() req: Request,
    @Body() body: Partial<FormularioDto>,
    @Param() param: FormularioUuidDto
  ) {
    const resultado = await this.formularioService.actualizar(
      param.idFormulario,
      body,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Actualizar el cuerpo del formulario',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @ApiBody({ type: FormularioEstructuraDto })
  @Patch('/:idFormulario/cuerpo')
  @SesionAdministradorUnidad()
  async actualizarFormulario(
    @Req() req: Request,
    @Body() body: FormularioEstructuraDto,
    @Param() param: FormularioUuidDto
  ) {
    const resultado = await this.formularioService.actualizarFormularioJson(
      param.idFormulario,
      body,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Publica el registro de una entidad',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @ApiBody({ type: PublicarFormularioDto })
  @Patch('/:idFormulario/publicar')
  @SesionAdministradorUnidad()
  async publicar(
    @Req() req: Request,
    @Param() param: FormularioUuidDto,
    @Body() formularioDto: PublicarFormularioDto
  ) {
    const resultado = await this.formularioService.publicar(
      param.idFormulario,
      formularioDto,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Despublicar el registro de una entidad',
  })
  @ApiParam({
    name: 'idFormulario',
    type: FormularioUuidDto,
  })
  @Patch('/:idFormulario/despublicar')
  @SesionAdministradorUnidad()
  async despublicar(@Req() req: Request, @Param() param: FormularioUuidDto) {
    const resultado = await this.formularioService.despublicar(
      param.idFormulario,
      Transiciones.DESPUBLICAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene la última versión de formulario en base al código',
  })
  @ApiParam({ name: 'codigoFormulario', type: FormularioCodigoDto })
  @Get('/:codigoFormulario/ultima-version')
  async obtenerUltimaVersion(
    @Req() req: Request,
    @Param() param: FormularioCodigoDto
  ) {
    const { idEntidad } = this.getSesionEntidad(req)
    const result = await this.formularioService.obtenerUltimaVersion(
      param.codigoFormulario,
      idEntidad
    )
    return this.success(result)
  }

  @ApiOperation({
    summary: 'Eliminar formulario',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @Delete('/:idFormulario')
  @SesionAdministradorUnidad()
  async eliminar(@Req() req: Request, @Param() param: FormularioUuidDto) {
    const resultado = await this.formularioService.eliminar(
      param.idFormulario,
      Transiciones.BORRAR,
      this.getSesionEntidad(req)
    )
    return this.successDelete(resultado)
  }

  @ApiOperation({
    summary: 'Clonar formulario',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @Post('/:idFormulario/clonar')
  @SesionAdministradorUnidad()
  async clonarFormulario(
    @Req() req: Request,
    @Param() param: FormularioUuidDto
  ) {
    const resultado = await this.formularioService.clonarFormulario(
      param.idFormulario,
      Transiciones.CLONAR,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Crear objeto',
  })
  @ApiBody({
    type: ObjetoDtoDB,
  })
  @Post('crear-objeto')
  @SesionAdministradorUnidad()
  async crearObjeto(@Req() req: Request, @Body() body: ObjetoDtoDB) {
    const resultado = await this.objetoService.crear(
      body,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Lista los objetos pertenecientes a una entidad',
  })
  @ApiQuery({
    name: 'filtroObjetoDto',
    type: FiltroObjetoDto,
  })
  @Get('/objetos/listar')
  @SesionAdministradorUnidad()
  async listarObjetos(
    @Req() req: Request,
    @Query() filtroObjetoDto: FiltroObjetoDto
  ) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.objetoService.listar(
      filtroObjetoDto,
      idEntidad
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Inactiva el objeto de una entidad',
  })
  @ApiParam({
    name: 'idObjeto',
    type: ObjetoUuidDto,
  })
  @Patch('/objeto/:idObjeto/inactivar')
  @SesionAdministradorUnidad()
  async inactivarObjeto(@Req() req: Request, @Param() param: ObjetoUuidDto) {
    const resultado = await this.objetoService.actualizar(
      param.idObjeto,
      { estado: EstadoObjeto.INACTIVO },
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Lista los campos definidos para una entidad',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @Get(':idFormulario/campos/listar')
  @SesionAdministradorUnidad()
  async listarCampo(@Req() req: Request, @Param() param: FormularioUuidDto) {
    const idEntidad = this.getEntidadObligatoria(req)
    const resultado = await this.campoService.listar(
      param.idFormulario,
      idEntidad
    )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Devuelve las versiones de un formulario',
  })
  @Get('/:idFormulario/versiones')
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @SesionAdministradorUnidad()
  async listarVersionesFormulario(
    @Req() req: Request,
    @Param() param: FormularioUuidDto
  ) {
    const resultado = await this.formularioService.listarVersionesFormulario(
      param.idFormulario,
      this.getEntidad(req)
    )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Lista paginada de iconos disponibles',
  })
  @ApiQuery({
    type: PaginacionQueryDto,
  })
  @Get('obtener/lista-iconos/google')
  async obtenerListaIconos(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const resultado =
      await this.materialIconService.obtenerListaIconos(paginacionQueryDto)
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Obtener vista previa de certificado dado un cuerpo',
  })
  @ApiQuery({ type: FormularioEstructuraDto })
  @Patch(':idFormulario/vista-pdf')
  @SesionAdministradorUnidad()
  async obtenerVistaPreviaPdf(
    @Req() req: Request,
    @Body() body: FormularioEstructuraDto
  ) {
    const resultado = await this.formularioService.obtenerVistaPreviaPdf(
      this.getSesionEntidad(req),
      body
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtener vista previa de certificado por id',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @Get(':idFormulario/vista-pdf')
  @SesionAdministradorUnidad()
  async obtenerVistaPreviaPdfPorId(
    @Req() req: Request,
    @Param() params: FormularioUuidDto
  ) {
    const resultado = await this.formularioService.obtenerVistaPreviaPdfPorId(
      params.idFormulario,
      this.getSesionEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Validar el formulario',
  })
  @ApiParam({ name: 'idFormulario', type: FormularioUuidDto })
  @Patch(':idFormulario/validar')
  async validarFormulario(@Param() params: FormularioUuidDto) {
    const result = await this.formularioService.validarFormulario(
      params.idFormulario
    )
    return this.success(result)
  }
}
