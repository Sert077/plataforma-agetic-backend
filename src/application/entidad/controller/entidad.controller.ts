import { FilesInterceptor } from '@nestjs/platform-express'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger'
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  Patch,
  UseGuards,
  Query,
  Delete,
  UseInterceptors,
  UploadedFiles,
  ParseFilePipe,
} from '@nestjs/common'

import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { Transiciones } from '@/common/transitions/constants/constants'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { EntidadService } from '../service/entidad.service'
import { BaseController } from '../../../common/base'
import { FiltroEntidadDto } from '../dtos'
import {
  SesionAdministradorEntidad,
  SesionAdministradorUnidad,
} from '@/common/decorators/sesion.decorator'
import { ActualizarEntidadDto, EntidadDto, NuevaEntidadDto } from '../dtos'
import { EntidadArbolService } from '../service/entidad-arbol.service'
import { EntidadUuidDto } from '../dtos'
import { MagicNumberValidator } from '@/common/validation/magic-number.validator'
import { ExactFilesCountPipe } from '@/common/validation/exact-files-validator'

@ApiTags('Entidades')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('entidades')
export class EntidadController extends BaseController {
  constructor(
    private readonly entidadService: EntidadService,
    private readonly entidadArbolService: EntidadArbolService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'Crea una nueva entidad',
  })
  @ApiBody({
    type: NuevaEntidadDto,
  })
  @Post()
  @SesionAdministradorUnidad()
  async crear(@Body() nuevaEntidadDto: NuevaEntidadDto, @Req() req: Request) {
    const resultado = await this.entidadService.crearEntidad(
      nuevaEntidadDto,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Actualizar una entidad',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @ApiBody({
    type: EntidadDto,
  })
  @Patch('/:idEntidad')
  @SesionAdministradorUnidad()
  async actualizar(
    @Req() req: Request,
    @Param() param: EntidadUuidDto,
    @Body() entidadDto: ActualizarEntidadDto
  ) {
    const resultado = await this.entidadService.actualizar(
      param.idEntidad,
      entidadDto,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Lista las agencias de una unidad certificadora',
  })
  @Get('/agencias')
  async listarTodos(@Req() req: Request) {
    const idUnidadCertificadora = this.getEntidad(req)
    const resultado = await this.entidadService.listarAgencias(
      idUnidadCertificadora
    )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene la información de la entidad',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @Get('/:idEntidad')
  async obtenerEntidad(@Param() param: EntidadUuidDto, @Req() req: Request) {
    const resultado = await this.entidadService.obtenerEntidad(
      param.idEntidad,
      undefined,
      this.getSesion(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene la información de la raíz de la entidad',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @Get('/:idEntidad/raiz')
  async obtenerEntidadRaiz(@Param() param: EntidadUuidDto) {
    const resultado = await this.entidadArbolService.obtenerEntidadRaiz(
      param.idEntidad
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Lista las entidades habilitadas',
  })
  @ApiQuery({
    name: 'filtroEntidadDto',
    type: FiltroEntidadDto,
  })
  @Get()
  async listar(
    @Query() filtroEntidadDto: FiltroEntidadDto,
    @Req() req: Request
  ) {
    const idRol = this.getRol(req)
    const idUsuario = this.getUser(req)
    const resultado = await this.entidadService.listar(
      idUsuario,
      idRol,
      filtroEntidadDto
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Activa el registro de una entidad',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @Patch('/:idEntidad/activar')
  async activar(@Req() req: Request, @Param() param: EntidadUuidDto) {
    const resultado = await this.entidadService.activar(
      param.idEntidad,
      Transiciones.ACTIVAR,
      this.getSesion(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Inactiva el registro de una entidad',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @Patch('/:idEntidad/inactivar')
  async inactivar(@Req() req: Request, @Param() param: EntidadUuidDto) {
    const resultado = await this.entidadService.inactivar(
      param.idEntidad,
      Transiciones.INACTIVAR,
      this.getSesion(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Borrar el registro de una entidad',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @Delete('/:idEntidad')
  async borrar(@Req() req: Request, @Param() param: EntidadUuidDto) {
    const resultado = await this.entidadService.borrar(
      param.idEntidad,
      Transiciones.BORRAR,
      this.getSesion(req)
    )
    return this.successDelete(resultado)
  }

  @ApiOperation({
    summary: 'Crea entidades con configuraciones como LOGO y MARCA DE AGUA',
  })
  @ApiBody({
    type: EntidadDto,
  })
  @Post('/unidad')
  @UseInterceptors(
    FilesInterceptor('files', 2, { limits: { fileSize: 2 * 1024 * 1024 } })
  )
  @SesionAdministradorEntidad()
  async crearEntidad(
    @Body() entidadDto: EntidadDto,
    @Req() req: Request,
    @UploadedFiles(
      new ExactFilesCountPipe(2),
      new ParseFilePipe({
        validators: [
          new MagicNumberValidator({
            fileTypes: ['jpg', 'jpeg', 'png'],
          }),
        ],
      })
    )
    files: BufferedFile[]
  ) {
    const result = await this.entidadService.crear(
      entidadDto,
      this.getSesionEntidad(req),
      files
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'Actualizar una entidad con logo y marca de agua',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @ApiBody({
    type: EntidadDto,
  })
  @Patch('/:idEntidad/unidad')
  @UseInterceptors(
    FilesInterceptor('files', 2, { limits: { fileSize: 2 * 1024 * 1024 } })
  )
  @SesionAdministradorEntidad()
  async actualizarUnidad(
    @Req() req: Request,
    @Param() param: EntidadUuidDto,
    @Body() entidadDto: ActualizarEntidadDto,
    @UploadedFiles(
      new ExactFilesCountPipe(2),
      new ParseFilePipe({
        validators: [
          new MagicNumberValidator({
            fileTypes: ['jpg', 'jpeg', 'png'],
          }),
        ],
      })
    )
    files: BufferedFile[]
  ) {
    const resultado = await this.entidadService.actualizarUnidad(
      param.idEntidad,
      entidadDto,
      this.getSesionEntidad(req),
      files
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene las imágenes de la entidad',
  })
  @ApiParam({
    name: 'idEntidad',
    type: EntidadUuidDto,
  })
  @Get('/:idEntidad/imagenes')
  async obtenerImagenes(@Param() param: EntidadUuidDto) {
    const resultado = await this.entidadService.obtenerImagenes(param.idEntidad)
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene las entidades',
  })
  @Get('/listado/entidades')
  async listarEntidad() {
    const resultado = await this.entidadService.listarEntidadRaices()
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene las unidades',
  })
  @Get('/:idEntidad/unidades')
  async listarUnidad(@Param() param: EntidadUuidDto) {
    const resultado = await this.entidadService.listarUnidad(param.idEntidad)
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary:
      'Obtiene un listado de entidades, unidades o agencias según el rol del usuario',
  })
  @Get('/listado/reportes')
  async listarPorRol(@Req() req: Request) {
    const sesion = this.getSesion(req)
    const resultado = await this.entidadService.listarPorRol(sesion)
    return this.successList(resultado)
  }
}
