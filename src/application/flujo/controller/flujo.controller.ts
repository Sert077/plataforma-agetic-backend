import { BaseController } from '@/common/base'
import {
  Body,
  Controller,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger'

import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { ParamUuidDto } from '@/common/dto/params-uuid.dto'
import { Transiciones } from '@/common/transitions/constants/constants'
import { MagicNumberValidator } from '@/common/validation/magic-number.validator'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { FileInterceptor } from '@nestjs/platform-express'
import {
  ActualizarFlujoDto,
  CrearFlujoDto,
  ExportarFlujoDto,
  FiltroFlujoDto,
  GuardarPosicionesFlujo,
  ImportarFlujoDto,
  ParamUuidFlujoDto,
  PublicarFlujoDto,
} from '../dto/flujo.dto'
import { ParamUuidNodoDto } from '../dto/nodo.dto'
import { FlujoService } from '../service/flujo.service'
import { GrafoService } from '../service/grafo.service'
import { TransferenciaService } from '../service/transferencia/transferencia.service'
import { FormularioUuidDto } from '@/application/entidad/dtos'
import { FlujoUuidDto, TramiteUuidDto } from '@/application/tramite/dto'
import { FlujoPublicadoDto } from '@/application/tramite/dto/params-id.dto'

@ApiTags('Flujos')
@ApiBearerAuth()
@Controller('flujos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class FlujoController extends BaseController {
  constructor(
    private readonly flujoService: FlujoService,
    private readonly grafoService: GrafoService,
    private readonly transferenciaService: TransferenciaService
  ) {
    super()
  }

  @ApiOperation({ summary: 'Listar todos los flujos' })
  @ApiQuery({ type: FiltroFlujoDto })
  @Get()
  @SesionAdministradorUnidad()
  async listar(@Query() FiltroFlujoDto: FiltroFlujoDto, @Req() req: Request) {
    const result = await this.flujoService.listar(
      FiltroFlujoDto,
      this.getEntidad(req)
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'Devuelve los campos de un flujo' })
  @ApiParam(FlujoUuidDto)
  @Get('/:idFlujo')
  @SesionAdministradorUnidad()
  async obtenerCamposFlujo(@Req() req: Request, @Param() param: FlujoUuidDto) {
    const idEntidad = this.getEntidad(req)
    const result = await this.flujoService.obtenerCampos(
      param.idFlujo,
      idEntidad
    )
    return this.success(result)
  }

  @ApiOperation({ summary: 'Devuelve las versiones de un flujo' })
  @ApiParam(FlujoUuidDto)
  @Get('/:idFlujo/versiones')
  @SesionAdministradorUnidad()
  async obtenerVersionesFlujo(
    @Req() req: Request,
    @Param() param: FlujoUuidDto
  ) {
    const idEntidad = this.getEntidad(req)
    const result = await this.flujoService.obtenerVersionesFlujo(
      param.idFlujo,
      idEntidad
    )
    return this.successList(result)
  }

  @ApiOperation({ summary: 'Crea un nuevo flujo' })
  @ApiBody({ type: CrearFlujoDto })
  @Post()
  @SesionAdministradorUnidad()
  async crear(@Req() req: Request, @Body() flujoDto: CrearFlujoDto) {
    const result = await this.flujoService.crear(
      flujoDto,
      this.getSesionEntidad(req)
    )
    return this.successList(result)
  }

  @ApiOperation({
    summary: 'Clona un flujo',
  })
  @ApiParam({ name: 'idFlujo', type: FlujoUuidDto })
  @Post('/:idFlujo/clonar')
  @SesionAdministradorUnidad()
  async clonarFlujo(@Req() req: Request, @Param() param: FlujoUuidDto) {
    const resultado = await this.flujoService.clonarFlujo(
      param.idFlujo,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene la última versión de flujo para un trámite',
  })
  @ApiParam(TramiteUuidDto)
  @Get('/:idFlujo/ultima-version/:idTramite')
  async obtenerUltimaVersion(
    @Param() param: FlujoPublicadoDto,
    @Req() req: Request
  ) {
    const { idTramite, idFlujo } = param
    const result = await this.flujoService.obtenerUltimaVersion(
      idTramite,
      idFlujo,
      this.getSesionEntidad(req)
    )
    return this.success(result)
  }

  @ApiOperation({ summary: 'Actualiza un flujo' })
  @ApiParam({ name: 'id', type: ParamUuidDto })
  @ApiBody({ type: ActualizarFlujoDto })
  @Patch(':idFlujo')
  @SesionAdministradorUnidad()
  async actualizar(
    @Param() params: FlujoUuidDto,
    @Req() req: Request,
    @Body() flujoDto: ActualizarFlujoDto
  ) {
    const { idFlujo } = params
    const result = await this.flujoService.actualizar(
      idFlujo,
      flujoDto,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Publica un flujo' })
  @ApiParam({ name: 'id', type: ParamUuidFlujoDto })
  @ApiBody({ type: PublicarFlujoDto })
  @Patch('/:idFlujo/publicar')
  @SesionAdministradorUnidad()
  async publicar(
    @Req() req: Request,
    @Param() params: ParamUuidFlujoDto,
    @Body() flujoDto: PublicarFlujoDto
  ) {
    const session = this.getSesionEntidad(req)
    const result = await this.flujoService.publicar(
      params.idFlujo,
      flujoDto,
      session
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Validar un flujo' })
  @ApiParam({ name: 'id', type: ParamUuidFlujoDto })
  @Patch('/:idFlujo/validar')
  async validar(@Req() req: Request, @Param() params: ParamUuidFlujoDto) {
    const result = await this.flujoService.validar(params.idFlujo)
    return this.success(result)
  }

  @ApiOperation({ summary: 'Despublica un flujo' })
  @ApiParam({ name: 'id', type: ParamUuidFlujoDto })
  @Patch('/:idFlujo/despublicar')
  @SesionAdministradorUnidad()
  async despublicar(@Req() req: Request, @Param() params: ParamUuidFlujoDto) {
    const result = await this.flujoService.actualizarEstado(
      params.idFlujo,
      this.getSesionEntidad(req),
      Transiciones.DESPUBLICAR
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Borra un flujo' })
  @ApiParam({ name: 'id', type: ParamUuidFlujoDto })
  @Patch('/:idFlujo/borrar')
  @SesionAdministradorUnidad()
  async borrar(@Req() req: Request, @Param() params: ParamUuidFlujoDto) {
    const result = await this.flujoService.actualizarEstado(
      params.idFlujo,
      this.getSesionEntidad(req),
      Transiciones.BORRAR
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Guarda un flujo' })
  @ApiParam({ name: 'id', type: ParamUuidFlujoDto })
  @ApiBody({ type: GuardarPosicionesFlujo })
  @Patch(':idFlujo/guardar')
  @SesionAdministradorUnidad()
  async guardarFlujo(
    @Req() req: Request,
    @Param() params: ParamUuidFlujoDto,
    @Body() guardarFlujo: GuardarPosicionesFlujo
  ) {
    const { idFlujo } = params
    const resultado = await this.flujoService.guardarFlujo(
      idFlujo,
      guardarFlujo,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Obtener nodos de un flujo' })
  @ApiParam({ name: 'idNodo', type: ParamUuidNodoDto })
  @Get('/nodos/:idNodo')
  @SesionAdministradorUnidad()
  async obtenerNodos(@Param() params: ParamUuidNodoDto, @Req() req: Request) {
    const resultado = await this.grafoService.obtenerNodosAnteriores(
      params.idNodo,
      this.getEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Obtener campos origenes al nodo de un flujo' })
  @ApiParam({ name: 'idNodo', type: ParamUuidNodoDto })
  @Get('/campos/:idNodo')
  @SesionAdministradorUnidad()
  async obtenerCampos(@Param() params: ParamUuidNodoDto, @Req() req: Request) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.flujoService.obtenerCamposFlujo(
      idEntidad,
      params.idNodo
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Obtener campos de un formulario' })
  @Post('/campos')
  async obtenerCamposFormulario(@Body() body) {
    const resultado = await this.flujoService.obtenerCamposFormulario(body)
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los campos destinos de un formulario por su IdFormulario',
  })
  @ApiParam(FormularioUuidDto)
  @Get(':idFormulario/campos')
  @SesionAdministradorUnidad()
  async obtenerCamposFormularioPorId(
    @Param() param: FormularioUuidDto,
    @Req() req: Request
  ) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.flujoService.obtenerCamposFormularioPorId(
      idEntidad,
      param.idFormulario
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los campos de un formulario por su IdFormulario',
  })
  @ApiParam(ParamUuidNodoDto)
  @Get(':idNodo/anteriores')
  @SesionAdministradorUnidad()
  async obtenerNodosAnteriores(
    @Param() param: ParamUuidNodoDto,
    @Req() req: Request
  ) {
    const resultado = await this.flujoService.obtenerNodosAnteriores(
      param.idNodo,
      this.getEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los campos de un formulario por su IdFormulario',
  })
  @ApiParam(ParamUuidNodoDto)
  @Get(':idNodo/siguientes')
  @SesionAdministradorUnidad()
  async obtenerSiguientesNodos(
    @Param() param: ParamUuidNodoDto,
    @Req() req: Request
  ) {
    const resultado = await this.flujoService.obtenerSiguientesNodos(
      param.idNodo,
      this.getEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Verifica si las conexiones de un nodo son correctas',
  })
  @ApiParam(ParamUuidNodoDto)
  @Get('/nodos/:idNodo/conexion-valida')
  @SesionAdministradorUnidad()
  async conexionValida(@Param() param: ParamUuidNodoDto, @Req() req: Request) {
    this.getEntidad(req)
    const resultado = await this.flujoService.conexionValido(param.idNodo)
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtener los flujos de un determinado trámite',
  })
  @ApiParam(TramiteUuidDto)
  @Get('/tramite/:idTramite')
  async listadoFlujos(@Param() param: TramiteUuidDto) {
    const { idTramite } = param
    const resultado = await this.flujoService.listarFlujos(idTramite)
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Exporta la configuración de un flujo completo',
  })
  @ApiParam(ParamUuidFlujoDto)
  @ApiBody({ type: ExportarFlujoDto })
  @Post('/:idFlujo/exportar')
  async exportar(
    @Param() param: ParamUuidFlujoDto,
    @Body() flujoDto: ExportarFlujoDto,
    @Req() req: Request
  ) {
    const { idFlujo } = param
    const idEntidad = this.getEntidad(req)
    const resultado = await this.transferenciaService.exportar(
      idFlujo,
      flujoDto,
      idEntidad
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Importa la configuración de un flujo completo',
  })
  @ApiBody({ type: ImportarFlujoDto })
  @Post('/importar')
  @UseInterceptors(FileInterceptor('file'))
  async importar(
    @Req() req: Request,
    @Body() flujoDto: ImportarFlujoDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: process.env.MAX_SIZE_FILE_DOCS
              ? Number(process.env.MAX_SIZE_FILE_DOCS)
              : 5 * 1024 * 1024,
          }),
          new MagicNumberValidator({
            fileTypes: ['ptc'],
          }),
        ],
      })
    )
    file: Express.Multer.File
  ) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.transferenciaService.importar(
      flujoDto,
      file,
      sesion
    )
    return this.success(resultado)
  }
}
