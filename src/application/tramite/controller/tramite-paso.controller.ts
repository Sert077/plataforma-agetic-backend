import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseFilePipeBuilder,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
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

import { BaseController } from '../../../common/base'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { TramitePasoUuidDto } from '../dto'
import { TramitePasoService } from '../service/tramite-paso.service'
import { ActualizarEstadoCustomDto } from '@/application/flujo/dto/tramite-paso.dto'
import { AnyFilesInterceptor, FilesInterceptor } from '@nestjs/platform-express'
import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { NumeroMagicoValidator } from '@/common/validation/numero-magico.validator'
import {
  MagicNumbersImages,
  MagicNumbersOtherFormats,
} from '@/common/utils/magic-numbers'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { TramiteProductoService } from '../service/tramite-producto.service'
import { TramiteSupervisoService } from '../service/tramite-supervisor.service'
import {
  ArchivoUuidDto,
  TramiteArchivoRespaldoDto,
} from '@/application/entidad/dtos'

@ApiTags('Tramite Paso')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('tramite-pasos')
export class TramitePasoController extends BaseController {
  constructor(
    private readonly tramitePasoService: TramitePasoService,
    private readonly tramiteProductoService: TramiteProductoService,
    private readonly tramiteSupervisorService: TramiteSupervisoService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'Actualiza un trámite paso',
  })
  @ApiParam(TramitePasoUuidDto)
  @ApiBody({ type: ActualizarEstadoCustomDto })
  @Patch('/:idTramitePaso/estado-custom')
  async listarTramitesDisponiblesEnPlataforma(
    @Param() params: TramitePasoUuidDto,
    @Body() datos: ActualizarEstadoCustomDto
  ) {
    const resultado = await this.tramitePasoService.actualizarEstadoCustom(
      params.idTramitePaso,
      datos
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Guardar un archivo respaldo del trámite',
  })
  @ApiBody({ type: TramiteArchivoRespaldoDto })
  @Post('/tramite/respaldo')
  @UseInterceptors(FilesInterceptor('file'))
  @SesionAdministradorUnidad()
  async guardarRespaldo(
    @Req() req: Request,
    @UploadedFiles(
      new ParseFilePipeBuilder()
        .addValidator(
          new NumeroMagicoValidator({
            allowedMagicNumbers: [
              MagicNumbersImages['.jpg'],
              MagicNumbersImages['.jpeg'],
              MagicNumbersImages['.png'],
              MagicNumbersOtherFormats['.pdf'],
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
    file: BufferedFile[],
    @Body() datos: TramiteArchivoRespaldoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const idEntidad = this.getEntidad(req)
    const result = await this.tramitePasoService.guardarRespaldo(
      idEntidad,
      datos.idTramitePaso,
      datos.idTramiteCertificacion,
      usuarioAuditoria,
      file,
      undefined
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'Guardar archivos adjuntos de un paso trámite',
  })
  @ApiParam(TramitePasoUuidDto)
  @ApiBody({ description: 'multipart/form-data' })
  @Patch('/:idTramitePaso/adjuntos')
  @UseInterceptors(AnyFilesInterceptor())
  async guardarAdjuntosDeUnPasoTramite(
    @Req() req: Request,
    @Param() param: TramitePasoUuidDto,
    // @Body() objetos: Record<string, string>,
    @UploadedFiles(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({
          maxSize: process.env.MAX_SIZE_FILE_DOCS
            ? Number(process.env.MAX_SIZE_FILE_DOCS)
            : 5 * 1024 * 1024,
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        })
    )
    files: BufferedFile[]
  ) {
    const session = this.getSesion(req)
    const idPasotramite = param.idTramitePaso
    const Adjuntos = files

    const resultado =
      await this.tramitePasoService.guardarAdjuntosDeUnPasoPeticion(
        session,
        idPasotramite,
        Adjuntos
        // objetos
      )
    return this.successDelete(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene un archivo del trámite paso',
  })
  @ApiParam({
    name: 'id-Paso',
    type: ArchivoUuidDto,
  })
  @ApiQuery({ type: ArchivoUuidDto })
  @Get('/:idTramitePaso/adjuntos')
  async obtenerArchivosPaso(
    @Param() param: TramitePasoUuidDto,
    @Query() query: ArchivoUuidDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const idTramitePaso = param.idTramitePaso
    const idArchivo = query.idArchivo
    const resultado = await this.tramitePasoService.obtenerArchivoPaso(
      session,
      idArchivo,
      idTramitePaso
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary:
      'Genera el documento pdf de un paso de tipo formulario/certificado',
  })
  @ApiParam({
    name: 'idPaso',
    type: TramitePasoUuidDto,
  })
  @Get('/:idTramitePaso/pdf')
  async obtenerDocumentoPaso(
    @Param() param: TramitePasoUuidDto,
    @Req() req: Request
  ) {
    const session = this.getSesionEntidad(req)
    const resultado = await this.tramitePasoService.generarDocumentoPaso(
      param.idTramitePaso,
      session
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene pasos de un tipo de nodo específico',
  })
  @ApiParam({
    name: 'idPaso',
    type: TramitePasoUuidDto,
  })
  @Get('/obtener-pasos-info/:idTramitePaso')
  async obtenerInfoDePasos(@Param() param: TramitePasoUuidDto) {
    const resultado1 =
      await this.tramiteSupervisorService.obtenerInfoPasoErrorEntradaSalida(
        param.idTramitePaso
      )
    return this.success(resultado1)
  }

  @ApiOperation({
    summary: 'Obtiene pasos tipo pdf de nodo específico',
  })
  @ApiParam({
    name: 'idPaso',
    type: TramitePasoUuidDto,
  })
  @Get('/:idTramitePaso/obtener-paso-pdf')
  async obtenerFormDetallePDFPorIdTramitePaso(
    @Param() param: TramitePasoUuidDto,
    @Req() req: Request
  ) {
    const sesion = this.getSesion(req)
    const resultado =
      await this.tramitePasoService.obtenerFormDetallePDFPorIdTramitePaso(
        param.idTramitePaso,
        sesion
      )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene información de pago',
  })
  @ApiParam({
    name: 'idPaso',
    type: TramitePasoUuidDto,
  })
  @Get('/:idTramitePaso/obtener-info-pago')
  async obtenerInformacionPagoPaso(@Param() param: TramitePasoUuidDto) {
    const resultado = await this.tramitePasoService.obtenerProductosDeUnPaso(
      param.idTramitePaso
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene el detalle de liquidación',
  })
  @ApiParam({
    name: 'idTramitePaso',
    type: TramitePasoUuidDto,
  })
  @Get('/:idTramitePaso/detalle-liquidacion')
  async obtenerProductos(@Param() params: TramitePasoUuidDto) {
    const resultado = await this.tramiteProductoService.listarPorIdTramitePaso(
      params.idTramitePaso
    )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene certificado pdf de un paso',
  })
  @Get('/:idTramitePaso/certificado-pdf')
  async obtenerCertificadoPdf(
    @Param() param: TramitePasoUuidDto,
    @Req() req: Request
  ) {
    const session = this.getSesionEntidad(req)
    const resultado = await this.tramitePasoService.obtenerCertificadoPaso(
      param.idTramitePaso,
      session
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene el motivo de anulación de un paso',
  })
  @Get('/:idTramitePaso/motivo-anulacion')
  async obtenerMotivoAnulacion(@Param() param: TramitePasoUuidDto) {
    const resultado = await this.tramitePasoService.obtenerMotivoAnulacion(
      param.idTramitePaso
    )
    return this.success(resultado)
  }
}
