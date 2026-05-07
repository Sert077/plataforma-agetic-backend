import { Request } from 'express'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger'
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  UsePipes,
} from '@nestjs/common'
import {
  CrearUsuarioAgenciaDto,
  CrearUsuarioEntidadUnidadDto,
  CrearUsuarioPlataformaDto,
} from '../dto/crear-usuario-plataforma.dto'
import {
  ActualizarUsuarioAgenciaDto,
  ActualizarUsuarioEntidadUnidadDto,
  ActualizarUsuarioPlataformaDto,
} from '../dto/actualizar-usuario-rol.dto'
import { JwtAuthGuard } from '@/core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { FiltrosUsuarioDto } from '../dto/filtros-usuario.dto'
import { UsuarioService } from '../service/usuario.service'
import { ParamIdDto } from '@/common/dto/params-id.dto'
import { PersonaDto } from '../dto/persona.dto'
import { BaseController } from '@/common/base'
import {
  ActivarInactivarUsuarioAdminPlataformaDto,
  ActivarInactivarUsuarioDto,
} from '../dto/usuario.dto'
import { CrearUsuarioPipe } from '../pipe/crear-usuario.pipe'
import { ActualizarUsuarioPipe } from '../pipe/actualizar-usuario.pipe'

@Controller('usuarios')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiTags('Usuarios')
export class UsuarioController extends BaseController {
  constructor(private usuarioService: UsuarioService) {
    super()
  }

  @ApiOperation({ summary: 'API para obtener el listado de usuarios' })
  @ApiBearerAuth()
  @Get()
  async listar(
    @Req() req: Request,
    @Query() paginacionQueryDto: FiltrosUsuarioDto
  ) {
    const sesion = this.getSesion(req)
    const result = await this.usuarioService.listar(
      sesion.idRol,
      paginacionQueryDto,
      sesion.usuarioAuditoria,
      sesion.idEntidad
    )
    return this.successListRows(result)
  }

  @ApiOperation({ summary: 'Obtiene la información del perfil del usuario' })
  @ApiBearerAuth()
  @Get('/cuenta/perfil')
  async obtenerPerfil(@Req() req: Request) {
    const user = req.user
    if (!user) {
      throw new BadRequestException(
        `Es necesario que esté autenticado para consumir este recurso.`
      )
    }
    const result = await this.usuarioService.buscarUsuarioPerfil(
      user.id,
      user.idRol!
    )
    return this.success(result)
  }

  @ApiOperation({ summary: 'API para crear un nuevo usuario' })
  @ApiBearerAuth()
  @ApiBody({
    description:
      'Esta API permite crear un nuevo usuario utilizando los datos proporcionados en el cuerpo de la solicitud.',
    required: true,
  })
  @UsePipes(CrearUsuarioPipe)
  @Post()
  async crear(
    @Req() req: Request,
    @Body()
    usuarioDto:
      | CrearUsuarioAgenciaDto
      | CrearUsuarioPlataformaDto
      | CrearUsuarioEntidadUnidadDto
  ) {
    const result = await this.usuarioService.crearUsuario(
      usuarioDto,
      this.getSesion(req)
    )
    return this.successCreate(result)
  }

  @ApiOperation({
    summary: 'Actualiza datos de un usuario administrador de plataforma',
  })
  @ApiBearerAuth()
  @ApiProperty({
    type: ParamIdDto,
  })
  @ApiBody({
    type: ActualizarUsuarioPlataformaDto,
    description:
      'Esta API permite actualizar los datos de un usuario utilizando los atributos proporcionados en el cuerpo de la solicitud.',
    required: true,
  })
  @UsePipes(ActualizarUsuarioPipe)
  @Patch(':id/administrador-plataforma')
  async actualizarAdministradorPlataforma(
    @Req() req: Request,
    @Param() params: ParamIdDto,
    @Body() usuarioDto: ActualizarUsuarioPlataformaDto
  ) {
    const { id: idUsuario } = params
    const sesion = this.getSesion(req)
    const result = await this.usuarioService.actualizarUsuario(
      idUsuario,
      usuarioDto,
      sesion
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Actualiza datos de un usuario' })
  @ApiBearerAuth()
  @ApiProperty({
    type: ParamIdDto,
  })
  @ApiBody({
    description:
      'Esta API permite actualizar los datos de un usuario utilizando los atributos proporcionados en el cuerpo de la solicitud.',
    required: true,
  })
  @UsePipes(ActualizarUsuarioPipe)
  @Patch(':id')
  async actualizarDatos(
    @Req() req: Request,
    @Param() params: ParamIdDto,
    @Body()
    usuarioDto: ActualizarUsuarioEntidadUnidadDto | ActualizarUsuarioAgenciaDto
  ) {
    const { id: idUsuario } = params
    const result = await this.usuarioService.actualizarUsuario(
      idUsuario,
      usuarioDto,
      this.getSesion(req)
    )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'Verifica con segip los datos de la persona',
  })
  @ApiBearerAuth()
  @ApiBody({ type: PersonaDto })
  @Post('contrastar')
  async constrastarPersona(
    @Body() personaDto: PersonaDto,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const resultado = await this.usuarioService.constrastarPersona(
      personaDto,
      usuarioAuditoria
    )
    return this.makeResponse(
      { ...resultado.datos, iop: resultado.iop },
      resultado.mensaje
    )
  }

  @ApiOperation({ summary: 'Inactiva un usuario que pertenece a una entidad' })
  @ApiBearerAuth()
  @ApiProperty({
    type: ActivarInactivarUsuarioDto,
  })
  @Patch('/:idUsuario/inactivacion/:idEntidad')
  async inactivarUsuarioEntidad(
    @Req() req: Request,
    @Param() params: ActivarInactivarUsuarioDto
  ) {
    const result = await this.usuarioService.inactivarUsuarioEntidad(
      params.idUsuario,
      params.idEntidad,
      this.getSesion(req)
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Activa un usuario que pertenece a una entidad' })
  @ApiBearerAuth()
  @ApiProperty({
    type: ActivarInactivarUsuarioDto,
  })
  @Patch('/:idUsuario/activacion/:idEntidad')
  async activarUsuarioEntidad(
    @Req() req: Request,
    @Param() params: ActivarInactivarUsuarioDto
  ) {
    const result = await this.usuarioService.activarUsuarioEntidad(
      params.idUsuario,
      params.idEntidad,
      this.getSesion(req)
    )
    return this.successUpdate(result)
  }

  @ApiOperation({ summary: 'Inactiva un usuario administrador de plataforma' })
  @ApiBearerAuth()
  @ApiProperty({
    type: ActivarInactivarUsuarioAdminPlataformaDto,
  })
  @Patch('/:idUsuario/administrador-plataforma/inactivacion')
  async inactivarUsuarioAdministradorPlataforma(
    @Req() req: Request,
    @Param() params: ActivarInactivarUsuarioAdminPlataformaDto
  ) {
    const result =
      await this.usuarioService.inactivarUsuarioAdministradorPlataforma(
        params.idUsuario,
        this.getSesion(req)
      )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'Activa un usuario administrador de plataforma',
  })
  @ApiBearerAuth()
  @ApiProperty({
    type: ActivarInactivarUsuarioAdminPlataformaDto,
  })
  @Patch('/:idUsuario/administrador-plataforma/activacion')
  async activarUsuarioAdministradorPlataforma(
    @Req() req: Request,
    @Param() params: ActivarInactivarUsuarioAdminPlataformaDto
  ) {
    const result =
      await this.usuarioService.activarUsuarioAdministradorPlataforma(
        params.idUsuario,
        this.getSesion(req)
      )
    return this.successUpdate(result)
  }

  @ApiOperation({
    summary: 'Obtiene usuarios operadores según el rol del usuario autenticado',
  })
  @ApiBearerAuth()
  @Get('operadores')
  async obtenerUsuarioOperador(@Req() req: Request) {
    const sesion = this.getSesion(req)
    const result = await this.usuarioService.obtenerUsuarioOperador(sesion)
    return this.success(result)
  }
}
