import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger'
import { FilesInterceptor } from '@nestjs/platform-express'
import {
  ParseFilePipeBuilder,
  UseInterceptors,
  UploadedFiles,
  Controller,
  HttpStatus,
  UseGuards,
  Delete,
  Param,
  Patch,
  Post,
  Get,
  Req,
  Query,
} from '@nestjs/common'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { ArchivoService } from '../service/archivo.service'
import { BaseController } from '../../../common/base'
import { MagicNumbersImages } from '@/common/utils/magic-numbers'
import { NumeroMagicoValidator } from '@/common/validation/numero-magico.validator'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { TipoArchivoEntidad } from '../constants'
import { ArchivoSolicitanteQueryDto, ArchivoUuidDto } from '../dtos'

@ApiTags('Archivos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('archivos')
export class ArchivoController extends BaseController {
  constructor(private readonly archivoService: ArchivoService) {
    super()
  }

  @ApiOperation({
    summary: 'Obtiene lista de archivos',
  })
  @Get()
  async obtenerArchivos(@Req() req: Request) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.archivoService.listar(idEntidad)
    return this.successList(resultado)
  }

  // Guardar imagenes solo para el campo presentador de imagen
  @ApiOperation({
    summary: 'Guardar un archivo',
  })
  @Post()
  @UseInterceptors(FilesInterceptor('file'))
  @SesionAdministradorUnidad()
  async guardar(
    @Req() req: Request,
    @UploadedFiles(
      new ParseFilePipeBuilder()
        .addValidator(
          new NumeroMagicoValidator({
            allowedMagicNumbers: [
              MagicNumbersImages['.jpg'],
              MagicNumbersImages['.jpeg'],
              MagicNumbersImages['.png'],
            ],
          })
        )
        .addMaxSizeValidator({
          maxSize: process.env.MAX_SIZE_FILE_DOCS
            ? Number(process.env.MAX_SIZE_FILE_DOCS)
            : 5 * 1024 * 1024,
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        })
    )
    file: BufferedFile[]
  ) {
    const usuarioAuditoria = this.getUser(req)
    const idEntidad = this.getEntidad(req)
    const result = await this.archivoService.guardar(
      idEntidad,
      TipoArchivoEntidad.FORMULARIO,
      file[0],
      usuarioAuditoria,
      true
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'Modificar un archivo',
  })
  @ApiParam({ name: 'idArchivo', type: ArchivoUuidDto })
  @Patch('/:idArchivo')
  @UseInterceptors(FilesInterceptor('file'))
  @SesionAdministradorUnidad()
  async modificar(
    @Req() req: Request,
    @Param() param: ArchivoUuidDto,
    @UploadedFiles(
      new ParseFilePipeBuilder()
        .addValidator(
          new NumeroMagicoValidator({
            allowedMagicNumbers: [
              MagicNumbersImages['.jpg'],
              MagicNumbersImages['.jpeg'],
              MagicNumbersImages['.png'],
            ],
          })
        )
        .addMaxSizeValidator({
          maxSize: process.env.MAX_SIZE_FILE_DOCS
            ? Number(process.env.MAX_SIZE_FILE_DOCS)
            : 5 * 1024 * 1024,
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        })
    )
    file: BufferedFile[]
  ) {
    const usuarioAuditoria = this.getUser(req)
    const idEntidad = this.getEntidad(req)
    const result = await this.archivoService.modificar(
      { idArchivo: param.idArchivo, idEntidad, file: file[0] },
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'Obtiene un archivo para el solicitante',
  })
  @ApiParam({
    name: 'idArchivo',
    type: ArchivoUuidDto,
  })
  @ApiQuery({
    type: ArchivoSolicitanteQueryDto,
  })
  @Get('/solicitante/:idArchivo')
  async obtenerArchivoSolicitante(
    @Param() param: ArchivoUuidDto,
    @Query() query: ArchivoSolicitanteQueryDto
  ) {
    const resultado = await this.archivoService.obtener(
      param.idArchivo,
      query.idEntidad
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene un archivo',
  })
  @ApiParam({
    name: 'idArchivo',
    type: ArchivoUuidDto,
  })
  @Get('/:idArchivo')
  @SesionAdministradorUnidad()
  async obtener(@Param() param: ArchivoUuidDto, @Req() req: Request) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.archivoService.obtener(
      param.idArchivo,
      idEntidad
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Borrar el registro de un archivo',
  })
  @ApiParam({
    name: 'idArchivo',
    type: ArchivoUuidDto,
  })
  @Delete('/:idArchivo')
  @SesionAdministradorUnidad()
  async borrar(@Req() req: Request, @Param() param: ArchivoUuidDto) {
    const usuarioAuditoria = this.getUser(req)
    const idEntidad = this.getEntidad(req)
    const resultado = await this.archivoService.eliminar(
      param.idArchivo,
      idEntidad,
      usuarioAuditoria
    )
    return this.successDelete(resultado)
  }

  @ApiOperation({
    summary: 'Clona un archivo',
  })
  @ApiParam({
    name: 'idArchivo',
    type: ArchivoUuidDto,
  })
  @Get('/:idArchivo/clonar')
  @SesionAdministradorUnidad()
  async clonar(@Param() param: ArchivoUuidDto, @Req() req: Request) {
    const resultado = await this.archivoService.clonar(
      param.idArchivo,
      this.getEntidad(req),
      this.getUser(req)
    )
    return this.success(resultado)
  }
}
