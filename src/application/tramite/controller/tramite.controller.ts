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
} from '@nestjs/common'

import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import { SesionAdministradorUnidad } from '@/common/decorators/sesion.decorator'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { TramiteService } from '../service/tramite.service'
import { BaseController } from '../../../common/base'
import { TramiteEntidadDto, TramiteUuidDto } from '../dto'
import {
  ActualizarDto,
  BodyConfigurarTramiteDto,
  CrearTramiteDto,
  HomologarTramiteDto,
  TramiteDto,
} from '../dto/tramite.dto'
import { Transiciones } from '@/common/transitions/constants/constants'
import { FlujoPublicadoDto } from '../dto/params-id.dto'

@ApiTags('Trámite')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('tramites')
export class TramiteController extends BaseController {
  constructor(private readonly tramiteService: TramiteService) {
    super()
  }

  @ApiOperation({
    summary: 'Crea un nuevo trámite',
  })
  @ApiBody({
    type: CrearTramiteDto,
  })
  @Post()
  @SesionAdministradorUnidad()
  async crear(@Body() crearTramiteDto: CrearTramiteDto, @Req() req: Request) {
    const resultado = await this.tramiteService.crear(
      crearTramiteDto,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Homologa un trámite creado en la plataforma a uno de GobBo',
  })
  @ApiParam(TramiteUuidDto)
  @ApiBody({ type: HomologarTramiteDto })
  @Patch('/:idTramite/homologar')
  @SesionAdministradorUnidad()
  async homologar(
    @Req() req: Request,
    @Param() param: TramiteUuidDto,
    @Body() tramiteDto: HomologarTramiteDto
  ) {
    const resultado = await this.tramiteService.homologar(
      param.idTramite,
      tramiteDto,
      Transiciones.HOMOLOGAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Lista con filtro de los trámites habilitados',
  })
  @ApiQuery({
    type: PaginacionQueryDto,
  })
  @Get()
  @SesionAdministradorUnidad()
  async listar(
    @Query() paginacionQueryDto: PaginacionQueryDto,
    @Req() req: Request
  ) {
    const resultado = await this.tramiteService.listar(
      paginacionQueryDto,
      this.getSesionEntidad(req)
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Lista simple de los trámites habilitados',
  })
  @Get('/listar')
  @SesionAdministradorUnidad()
  async listarSimple(@Req() req: Request) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.tramiteService.listarSimple(idEntidad)
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Lista de trámites publicados según el rol del usuario',
  })
  @Get('/listar/publicados')
  async listarPublicadosSegunRol(@Req() req: Request) {
    const sesion = this.getSesion(req)
    const resultado = await this.tramiteService.listarPublicadosSegunRol(sesion)
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene el registro de un trámite',
  })
  @ApiParam(TramiteUuidDto)
  @Get('/:idTramite')
  @SesionAdministradorUnidad()
  async obtenerTramite(@Param() id: TramiteUuidDto, @Req() req: Request) {
    const resultado = await this.tramiteService.obtenerTramite(
      id.idTramite,
      this.getEntidad(req)
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Actualiza los datos de un trámite',
  })
  @ApiParam(TramiteUuidDto)
  @ApiBody({
    type: TramiteDto,
  })
  @Patch('/:idTramite')
  @SesionAdministradorUnidad()
  async actualizar(
    @Req() req: Request,
    @Param() param: TramiteUuidDto,
    @Body() tramiteDto: ActualizarDto
  ) {
    const resultado = await this.tramiteService.actualizar(
      param.idTramite,
      tramiteDto,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Publica un tramite' })
  @ApiParam(TramiteUuidDto)
  @Patch('/:idTramite/publicar')
  @SesionAdministradorUnidad()
  async publicar(@Req() req: Request, @Param() param: TramiteUuidDto) {
    const resultado = await this.tramiteService.publicar(
      param.idTramite,
      Transiciones.PUBLICAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Despublica un trámite' })
  @ApiParam(TramiteUuidDto)
  @Patch('/:idTramite/despublicar')
  @SesionAdministradorUnidad()
  async despublicar(@Req() req: Request, @Param() param: TramiteUuidDto) {
    const resultado = await this.tramiteService.despublicar(
      param.idTramite,
      Transiciones.DESPUBLICAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Elimina un trámite de la lista' })
  @ApiParam(TramiteUuidDto)
  @Patch('/:idTramite/borrar')
  @SesionAdministradorUnidad()
  async borrado(@Req() req: Request, @Param() param: TramiteUuidDto) {
    const resultado = await this.tramiteService.borrado(
      param.idTramite,
      Transiciones.BORRAR,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los trámites disponibles en la plataforma',
  })
  @Get('/disponibles/plataforma')
  async listarTramitesDisponiblesEnPlataforma() {
    const resultado =
      await this.tramiteService.listarTramitesDisponiblesEnPlataforma()
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Configura el trámite',
  })
  @ApiParam(TramiteUuidDto)
  @ApiBody({ type: BodyConfigurarTramiteDto })
  @Patch('/:idTramite/configurar')
  async configurar(
    @Req() req: Request,
    @Param() param: TramiteUuidDto,
    @Body() configurarData: BodyConfigurarTramiteDto
  ) {
    const resultado = await this.tramiteService.configurarTramite(
      param.idTramite,
      configurarData,
      this.getSesionEntidad(req)
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Lista los trámites habilitados de acuerdo al idEntidad enviado',
  })
  @ApiParam(TramiteEntidadDto)
  @Get('/listado/tramites/:idEntidad')
  async listadoSimple(@Param() param: TramiteEntidadDto) {
    const { idEntidad } = param
    const resultado = await this.tramiteService.listarSimple(idEntidad)
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los flujos publicados de un trámite',
  })
  @ApiParam(TramiteUuidDto)
  @Get('/:idTramite/flujos/:idFlujo')
  async obtenerFlujoPublicado(@Param() flujoPublicado: FlujoPublicadoDto) {
    const { idTramite, idFlujo } = flujoPublicado
    const resultado = await this.tramiteService.obtenerFlujosPublicados(
      idTramite,
      idFlujo
    )
    return this.successList(resultado)
  }
}
