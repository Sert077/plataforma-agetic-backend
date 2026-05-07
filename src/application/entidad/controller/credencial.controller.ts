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

import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { CredencialService } from '../service/credencial.service'
import { FiltroCredencialDto } from '../dtos'
import { BaseController } from '@/common/base'
import { Transiciones } from '@/common/transitions/constants/constants'
import { TipoCredencial } from '../constants'
import { BufferedFile } from '@/core/external-services/minio-client/interfaces/file.model'
import { FilesInterceptor } from '@nestjs/platform-express'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import {
  ActualizarCertificadoDto,
  ActualizarCredencialDto,
  CrearCertificadoDto,
  CrearCredencialDto,
  CredencialUuidDto,
} from '../dtos'

@ApiTags('Entidades')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('credenciales')
export class CredencialController extends BaseController {
  constructor(private readonly credencialService: CredencialService) {
    super()
  }

  @ApiOperation({
    summary: 'Obtiene la lista de credenciales con filtros',
  })
  @ApiQuery({
    type: FiltroCredencialDto,
    name: 'filtroCredencialDto',
  })
  @Get()
  @SesionAdministradorUnidad()
  async listarConFiltros(
    @Req() req: Request,
    @Query() filtroCredencialDto: FiltroCredencialDto
  ) {
    const resultado = await this.credencialService.listarConFiltros(
      filtroCredencialDto,
      this.getSesionEntidad(req)
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene la lista de credenciales',
  })
  @Get('/listar')
  @SesionAdministradorUnidad()
  async listar(
    @Req() req: Request,
    @Query() param: { tipos: TipoCredencial[] }
  ) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.listar(sesion, param.tipos)
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Crea un nuevo certificado',
  })
  @ApiBody({
    type: CrearCertificadoDto,
  })
  @Post('/certificado')
  @UseInterceptors(
    FilesInterceptor('certificado', 1, {
      limits: { fileSize: 5 * 1024 * 1024 },
    })
  )
  @SesionAdministradorUnidad()
  async crearCertificado(
    @Body() credencialDto: CrearCertificadoDto,
    @Req() req: Request,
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
    file: BufferedFile[]
  ) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.crearCertificado(
      credencialDto,
      sesion,
      file[0]
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Crea una nueva credencial',
  })
  @ApiBody({
    type: CrearCredencialDto,
  })
  @Post()
  @SesionAdministradorUnidad()
  async crear(@Body() credencialDto: CrearCredencialDto, @Req() req: Request) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.crear(credencialDto, sesion)
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Actualiza un certificado ya existente',
  })
  @ApiParam({
    type: CredencialUuidDto,
    name: 'idCredencial',
  })
  @ApiBody({
    type: ActualizarCertificadoDto,
  })
  @Patch('/certificado/:idCredencial')
  @UseInterceptors(FilesInterceptor('certificado'))
  async actualizarCertificado(
    @Req() req: Request,
    @Param() params: CredencialUuidDto,
    @Body() credencialDto: ActualizarCertificadoDto,
    @UploadedFiles()
    file: BufferedFile[]
  ) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.actualizarDatosCertificado(
      params.idCredencial,
      credencialDto,
      sesion,
      file
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Actualiza una credencial ya existente',
  })
  @ApiParam({
    type: CredencialUuidDto,
    name: 'idCredencial',
  })
  @ApiBody({
    type: ActualizarCredencialDto,
  })
  @Patch('/:idCredencial')
  async actualizar(
    @Req() req: Request,
    @Param() params: CredencialUuidDto,
    @Body() credencialDto: ActualizarCredencialDto
  ) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.actualizarDatos(
      params.idCredencial,
      credencialDto,
      sesion
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Publica un credencial',
  })
  @ApiParam({
    type: CredencialUuidDto,
    name: 'idCredencial',
  })
  @Patch('/:idCredencial/publicar')
  async publicar(@Req() req: Request, @Param() params: CredencialUuidDto) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.publicar(
      params.idCredencial,
      Transiciones.PUBLICAR,
      sesion
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Despublicar un credencial',
  })
  @ApiParam({
    type: CredencialUuidDto,
    name: 'idCredencial',
  })
  @Patch('/:idCredencial/despublicar')
  async inactivar(@Req() req: Request, @Param() params: CredencialUuidDto) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.despublicar(
      params.idCredencial,
      Transiciones.DESPUBLICAR,
      sesion
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Borra una credencial ya existente de la lista',
  })
  @ApiParam({
    type: CredencialUuidDto,
    name: 'idCredencial',
  })
  @Patch('/:idCredencial/borrar')
  async borrar(@Req() req: Request, @Param() params: CredencialUuidDto) {
    const sesion = this.getSesionEntidad(req)
    const resultado = await this.credencialService.borrar(
      params.idCredencial,
      Transiciones.BORRAR,
      sesion
    )
    return this.successUpdate(resultado)
  }
}
