import { BaseController } from '@/common/base'
import {
  Body,
  Controller,
  Get,
  HttpStatus,
  ParseFilePipeBuilder,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger'
import { TramitePublicoService } from '../service/tramite-publico.service'
import { DocumentoCiteDto } from '../dto/params-id.dto'
import { FileInterceptor } from '@nestjs/platform-express'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { HabilitadosPortalQueryDto, PaginacionBusquedaPortalDto } from '../dto'
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler'

@ApiTags('Público')
@Controller('publico')
@UseGuards(ThrottlerGuard)
export class TramitePublicoController extends BaseController {
  constructor(private readonly tramitePublicoService: TramitePublicoService) {
    super()
  }

  @ApiOperation({
    summary: 'Buscar trámite',
  })
  @ApiQuery({ type: PaginacionBusquedaPortalDto })
  @Get('/tramites/busqueda')
  async buscarTramite(@Query() query: PaginacionBusquedaPortalDto) {
    const resultado = await this.tramitePublicoService.buscarTramite(query)
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene trámites destacados',
  })
  @Get('/tramites/destacados')
  async obtenerDestacados() {
    const resultado = await this.tramitePublicoService.listarDestacados()
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene trámites habilitados y/o por entidad',
  })
  @Get('/tramites/habilitados')
  async obtenerHabilitados(
    @Query() paginacionQueryDto: HabilitadosPortalQueryDto
  ) {
    const resultado =
      await this.tramitePublicoService.listarHabilitados(paginacionQueryDto)
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene entidades certificadoras',
  })
  @Get('/entidades/certificadoras')
  async obtenerCertificadoras() {
    const entidades =
      await this.tramitePublicoService.listarEntidadesCertificadoras()
    return this.success(entidades)
  }

  @ApiOperation({
    summary: 'Obtiene estadísticas generales',
  })
  @Get('/estadisticas')
  async obtenerEstadisticas() {
    const respuesta = await this.tramitePublicoService.obtenerEstadisticas()
    return this.success(respuesta)
  }

  @ApiOperation({
    summary: 'Obtiene un certificado desde el portal público',
  })
  @SkipThrottle()
  @Post('/certificado')
  async obtenerCertificado(@Body() datos: DocumentoCiteDto) {
    const result =
      await this.tramitePublicoService.obtenerDocumentoPorCite(datos)
    return this.success(result)
  }

  @ApiOperation({
    summary: 'Obtiene un información de un certificado desde el portal público',
  })
  @SkipThrottle()
  @Post('/verificar-certificado')
  async verificarCertificado(@Body() datos: DocumentoCiteDto) {
    const result =
      await this.tramitePublicoService.verificarCertificadoPorCite(datos)
    return this.success(result)
  }

  @ApiOperation({
    summary: 'Sube un archivo para recuperar el certificado',
  })
  @SkipThrottle()
  @Post('verificar-certificado-pdf')
  @UseInterceptors(FileInterceptor('file'))
  async guardar(
    @UploadedFile(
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
    file: BufferedFile,
    @Body() datos: any
  ) {
    const result =
      await this.tramitePublicoService.verificarCertificadoPorCitePdf(
        file,
        datos
      )
    return this.success(result)
  }
}
