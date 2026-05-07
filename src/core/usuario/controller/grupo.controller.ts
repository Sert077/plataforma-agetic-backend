import { BaseController } from '@/common/base'
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger'
import { Request } from 'express'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import {
  CrearGrupoDto,
  ActualizarGrupoDto,
  GrupoUuidDto,
  FiltroGrupoDto,
  GrupoNombreDto,
} from '../dto/grupo.dto'
import { GrupoService } from '../service/grupo.service'
import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { Transiciones } from '@/common/transitions/constants/constants'
import { idUsuariosDto } from '../dto/usuario.dto'
import { GrupoUsuarioUuidDto } from '../dto/grupo-usuario.dto'

@ApiTags('Grupos')
@ApiBearerAuth()
@Controller('grupos')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class GrupoController extends BaseController {
  constructor(private readonly grupoService: GrupoService) {
    super()
  }

  @ApiOperation({
    summary:
      'Listar todos los grupos pertenecientes a una entidad con paginación',
  })
  @ApiQuery({
    type: FiltroGrupoDto,
  })
  @Get()
  async listar(@Req() req: Request, @Query() filtroGrupoDto: FiltroGrupoDto) {
    const idEntidad = this.getEntidad(req)
    const result = await this.grupoService.listar(idEntidad, filtroGrupoDto)
    return this.successListRows(result)
  }

  @ApiOperation({
    summary: 'Obtiene el detalle del grupo mediante su id',
  })
  @ApiParam(GrupoUuidDto)
  @Get('/:idGrupo')
  async obtenerPorId(@Param() params: GrupoUuidDto) {
    const result = await this.grupoService.buscarPorId(params.idGrupo)
    return this.successList(result)
  }

  @ApiOperation({
    summary: 'Obtiene el detalle del grupo mediante su nombre',
  })
  @ApiParam(GrupoNombreDto)
  @Get('/nombre/:nombreGrupo')
  async obtenerPorNombre(@Req() req: Request, @Param() params: GrupoNombreDto) {
    const idEntidad = this.getEntidad(req)
    const nombre = params.nombreGrupo

    const result = await this.grupoService.buscarPorNombre(nombre, idEntidad)
    return this.success(result)
  }

  @ApiOperation({ summary: 'Listar todos grupos pertenecientes a una entidad' })
  @Get('/listar/todos')
  async listarSimple(@Req() req: Request) {
    const idEntidad = this.getEntidad(req)
    const resultado = await this.grupoService.listarSimple(idEntidad)
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Listar todos los usuarios pertenecientes a un grupo',
  })
  @ApiParam(GrupoUuidDto)
  @ApiQuery({ type: PaginacionQueryDto })
  @Get('/:idGrupo/usuarios')
  async listarUsuarios(
    @Param() params: GrupoUuidDto,
    @Query() paginacion: PaginacionQueryDto
  ) {
    const resultado = await this.grupoService.listarUsuarios(
      params.idGrupo,
      paginacion
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene una lista de usuario-rol por grupo',
  })
  @ApiParam(GrupoUuidDto)
  @Get('/:idGrupo/usuario-rol')
  async listarOperadoresPorIdGrupo(
    @Req() req: Request,
    @Param() params: GrupoUuidDto
  ) {
    const idEntidad = this.getEntidadObligatoria(req)
    const resultado = await this.grupoService.listarOperadoresPorIdGrupo(
      params.idGrupo,
      idEntidad
    )
    return this.successList(resultado)
  }

  @ApiOperation({ summary: 'Crear un nuevo grupo' })
  @ApiBody({
    type: CrearGrupoDto,
  })
  @Post()
  async crear(@Req() req: Request, @Body() grupoDto: CrearGrupoDto) {
    const usuarioAuditoria = this.getUser(req)
    const idEntidad = this.getEntidad(req)
    const result = await this.grupoService.crear(
      idEntidad,
      grupoDto,
      usuarioAuditoria
    )
    return this.successCreate(result)
  }

  @ApiOperation({ summary: 'Inactiva la asignacion de un usuario a un grupo' })
  @ApiBody({
    type: idUsuariosDto,
  })
  @ApiParam(GrupoUsuarioUuidDto)
  @Patch('/:idGrupoUsuario/desasignacion')
  async desasignarUsuario(
    @Req() req: Request,
    @Param() params: GrupoUsuarioUuidDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const result = await this.grupoService.desasignarUsuario(
      params.idGrupoUsuario,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Actualiza los datos de un grupo' })
  @ApiBody({
    type: ActualizarGrupoDto,
  })
  @ApiParam(GrupoUuidDto)
  @Patch('/:idGrupo')
  async actualizar(
    @Req() req: Request,
    @Param() params: GrupoUuidDto,
    @Body() grupoDto: ActualizarGrupoDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const idEntidad = this.getEntidadObligatoria(req)
    const result = await this.grupoService.actualizarDatos(
      params.idGrupo,
      idEntidad,
      grupoDto,
      usuarioAuditoria
    )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'Publicar el registro de un grupo',
  })
  @ApiParam(GrupoUuidDto)
  @Patch('/:idGrupo/publicar')
  async publicar(@Req() req: Request, @Param() param: GrupoUuidDto) {
    const usuarioAuditoria = this.getUser(req)
    const resultado = await this.grupoService.publicar(
      param.idGrupo,
      Transiciones.PUBLICAR,
      usuarioAuditoria
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Despublicar el registro de un grupo',
  })
  @ApiParam(GrupoUuidDto)
  @Patch('/:idGrupo/despublicar')
  async despublicar(@Req() req: Request, @Param() param: GrupoUuidDto) {
    const usuarioAuditoria = this.getUser(req)
    const resultado = await this.grupoService.despublicar(
      param.idGrupo,
      Transiciones.DESPUBLICAR,
      usuarioAuditoria
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({
    summary: 'Borrar el registro de un grupo',
  })
  @ApiParam(GrupoUuidDto)
  @Patch('/:idGrupo/borrar')
  async borrar(@Req() req: Request, @Param() param: GrupoUuidDto) {
    const usuarioAuditoria = this.getUser(req)
    const resultado = await this.grupoService.borrar(
      param.idGrupo,
      Transiciones.BORRAR,
      usuarioAuditoria
    )
    return this.successUpdate(resultado)
  }
}
