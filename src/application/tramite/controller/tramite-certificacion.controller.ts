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

import { PaginacionQueryDto } from '@/common/dto/paginacion-query.dto'
import { CasbinGuard } from '@/core/authorization/guards/casbin.guard'
import { BaseController } from '../../../common/base'
import { JwtAuthGuard } from '../../../core/authentication/guards/jwt-auth.guard'
import {
  AnulacionDto,
  ReasignacionAgenciaDto,
} from '../dto/tramite-certificacion.dto'
import {
  EjecutarAccionDto,
  GuardarFormularioDetalleDto,
} from '../dto/formularioDetalle.dto'
import {
  IdsTramitePasoYTramiCertificacion,
  PaginacionTramiteDto,
  PeticionFormPathParams,
  TipoTramiteCertificacionDto,
  TramiteBandejasDto,
  TramiteCertificacionUuidDto,
  TramitePasoUuidDto,
  TramiteReclamoDto,
  TramiteUuidDto,
} from '../dto/params-id.dto'
import {
  DerivarASiguientePasoDto,
  FiltroTramiteFallidoDto,
  FiltroTramiteSeguimientoDto,
  ObtenerCertificadosPdfDto,
  ReasignarTramitePasoOperadorDto,
} from '../dto/tramite-certificacion.dto'
import { TramiteCertificacionService } from '../service/tramite-certificacion.service'
import { TransicionFormularioService } from '../service/transiciones/formulario/transicion-formulario.service'
import { TramitePpeService } from '../service/transiciones/pago/tramite-ppe.service'
import { TransicionPagoService } from '../service/transiciones/pago/transicion-pago.service'
import { OidcAccessToken } from '@/core/authentication/decorator/oidc-access-token.decorator'
import { TramiteFormularioService } from '../service/transiciones/formulario/tramite-formulario.service'
import { FileInterceptor } from '@nestjs/platform-express'
import { TramiteObservacionService } from '../service/tramite-obsercacion.service'
import { TramiteSupervisoService } from '../service/tramite-supervisor.service'
import { Request } from 'express'
import { MagicNumberValidator } from '@/common/validation/magic-number.validator'
import { TransicionCertificadoService } from '../service/transiciones/certificado/transicion-certificado.service'
import { ForzarPasoDto } from '../dto'
import {
  PeticionAccionDto,
  PeticionOpcionesDto,
} from '@/application/entidad/dtos'

@ApiTags('Trámites Certificaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('tramites-certificaciones')
export class TramiteCertificacionController extends BaseController {
  constructor(
    private readonly tramiteCertificacionService: TramiteCertificacionService,
    private readonly transicionPagoService: TransicionPagoService,
    private readonly tramitePpeService: TramitePpeService,
    private readonly transicionFormularioService: TransicionFormularioService,
    private readonly transicionCertificadoService: TransicionCertificadoService,
    private readonly tramiteFormularioService: TramiteFormularioService,
    private readonly tramiteObservaconService: TramiteObservacionService,
    private readonly TramiteSupervisoService: TramiteSupervisoService
  ) {
    super()
  }

  @ApiOperation({
    summary: 'Crea un nuevo trámite certificación',
  })
  @ApiParam(TramiteUuidDto)
  @ApiQuery({ type: TipoTramiteCertificacionDto })
  @Post(':idTramite')
  async crear(
    @Query() tipo: TipoTramiteCertificacionDto,
    @Req() req: Request,
    @Param() tramite: TramiteUuidDto
  ) {
    const resultado = await this.tramiteCertificacionService.crear(
      tramite.idTramite,
      tipo,
      this.getSesionEntidad(req)
    )
    return this.successCreate(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene paso actual del trámite',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get(':idTramiteCertificacion/paso-actual')
  async obtenerTramitePasoActual(
    @Param() param: TramiteCertificacionUuidDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const resultado = await this.tramiteCertificacionService.obtenerPasoActual(
      session,
      param.idTramiteCertificacion
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene el detalle de un trámite paso',
  })
  @ApiParam(IdsTramitePasoYTramiCertificacion)
  @Get(':idTramiteCertificacion/paso-detalle/:idTramitePaso')
  async obtenerDetalleTramitePaso(
    @Param() param: IdsTramitePasoYTramiCertificacion,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerTramitePasoDetalle(
        param.idTramiteCertificacion,
        param.idTramitePaso,
        session
      )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Lista los trámites certificaciones de un trámite',
  })
  @ApiParam(TramiteUuidDto)
  @ApiQuery({
    type: PaginacionQueryDto,
  })
  @Get('listar/:idTramite')
  async listar(
    @Query() paginacionQueryDto: PaginacionQueryDto,
    @Param() id: TramiteUuidDto
  ) {
    const resultado = await this.tramiteCertificacionService.listar(
      paginacionQueryDto,
      id.idTramite
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Actualiza el estado de un trámite certificación',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Patch('/:idTramiteCertificacion/eliminar')
  async actualizar(
    @Req() req: Request,
    @Param() param: TramiteCertificacionUuidDto
  ) {
    const usuarioAuditoria = this.getUser(req)
    const resultado = await this.tramiteCertificacionService.eliminar(
      param.idTramiteCertificacion,
      usuarioAuditoria
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Guarda el detalle del formulario validado' })
  @ApiParam({
    name: 'idTramiteCertificacion',
    type: TramiteCertificacionUuidDto,
  })
  @ApiBody({ type: GuardarFormularioDetalleDto })
  @Post('/:idTramiteCertificacion/guardar-detalle')
  async guardarFormularioValidado(
    @Req() req: Request,
    @Param() params: TramiteCertificacionUuidDto,
    @Body() body: GuardarFormularioDetalleDto
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    const { formDetalle } = body
    const resultado = await this.transicionFormularioService.ejecutar(
      'guardar',
      {
        idTramiteCertificacion,
        formDetalle,
        session,
        validar: true,
      }
    )
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Ejecuta la acción para el formulario' })
  @ApiParam({
    name: 'idTramiteCertificacion',
    type: TramiteCertificacionUuidDto,
  })
  @ApiBody({ type: EjecutarAccionDto })
  @Post('/:idTramiteCertificacion/ejecutar-accion')
  async ejecutarAccion(
    @Req() req: Request,
    @Param() params: TramiteCertificacionUuidDto,
    @Body() body: EjecutarAccionDto
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    const { accion, observacion, tipo } = body
    const resultado = await this.transicionFormularioService.ejecutar(accion, {
      idTramiteCertificacion,
      session,
      ...(observacion ? { observacion } : {}),
      ...(tipo ? { tipo } : {}),
    })
    return this.successUpdate(resultado)
  }

  @ApiOperation({ summary: 'Aprobar el formulario' })
  @ApiParam({
    name: 'idTramiteCertificacion',
    type: TramiteCertificacionUuidDto,
  })
  @Post('/:idTramiteCertificacion/aprobar')
  async aprobarFormulario(
    @Req() req: Request,
    @OidcAccessToken() accessToken: string,
    @Param() params: TramiteCertificacionUuidDto
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    const resultado = await this.transicionFormularioService.ejecutar(
      'solicitar_aprobacion',
      {
        idTramiteCertificacion,
        accessToken,
        session,
      }
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Guarda el detalle de un formulario temporalmente' })
  @ApiParam({ name: 'idFormulario', type: TramiteCertificacionUuidDto })
  @ApiBody({ type: GuardarFormularioDetalleDto })
  @Post('/:idTramiteCertificacion/guardar-temporal')
  async guardarDetalleFormularioTemporal(
    @Req() req: Request,
    @Param() params: TramiteCertificacionUuidDto,
    @Body() body: GuardarFormularioDetalleDto
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    const { formDetalle } = body

    const resultado = await this.tramiteFormularioService.guardaFormulario(
      idTramiteCertificacion,
      formDetalle,
      session
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Lista los trámites del solicitante' })
  @ApiQuery({ type: PaginacionTramiteDto })
  @Get('/mis-tramites/solicitante')
  async ListarTramitesSolicitante(
    @Query() paginacionQueryDto: PaginacionTramiteDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerTramitesSolictanteBandeja(
        paginacionQueryDto,
        session
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Lista los trámites pendientes de un usuario' })
  @ApiQuery({ type: PaginacionTramiteDto })
  @Get('/tramites/pendientes')
  async ListarTramitesPendientesDeUnUsuario(
    @Query() paginacionQueryDto: PaginacionTramiteDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerTramitesPendientesBandeja(
        paginacionQueryDto,
        session
      )
    return this.successListRows(resultado)
  }

  @ApiOperation({ summary: 'Lista las solicitudes de un usuario' })
  @ApiQuery({ type: PaginacionTramiteDto })
  @Get('/tramites/solicitudes')
  async ListarTramitesDerivadosAGruposDeUnUsuario(
    @Query() paginacionQueryDto: PaginacionTramiteDto,
    @Req() req: Request
  ) {
    const session = this.getSesionEntidad(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerTramitesPendientesDerivadosAGruposDeUnUsuario(
        paginacionQueryDto,
        session
      )
    return this.successListRows(resultado)
  }

  @ApiOperation({ summary: 'Lista los trámites concluidos de un usuario' })
  @ApiQuery({ type: PaginacionTramiteDto })
  @Get('/tramites/concluidos')
  async ListarTramitesConcluidosDeUnUsuario(
    @Query() paginacionQueryDto: PaginacionTramiteDto,
    @Req() req: Request
  ) {
    const session = this.getSesionEntidad(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerTramitesConcluidosBandeja(
        paginacionQueryDto,
        session
      )
    return this.successListRows(resultado)
  }

  @ApiOperation({ summary: 'Lista los trámites rechazados de un usuario' })
  @ApiQuery({ type: PaginacionTramiteDto })
  @Get('/tramites/rechazados')
  async listarTramitesRechazadosDeUnUsuario(
    @Query() paginacionQueryDto: PaginacionTramiteDto,
    @Req() req: Request
  ) {
    const session = this.getSesionEntidad(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerTramitesRechazadosBandeja(
        paginacionQueryDto,
        session
      )
    return this.successListRows(resultado)
  }

  @ApiOperation({ summary: 'Reclama el trámite paso para su atención' })
  @ApiParam(TramiteCertificacionUuidDto)
  @Patch('/:idTramiteCertificacion/reclamar-paso')
  async ReclamarPasoTramitePaso(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request
  ) {
    const { idTramiteCertificacion } = params
    const session = this.getSesion(req)

    const resultado = await this.transicionFormularioService.ejecutar(
      'reclamar',
      {
        idTramiteCertificacion,
        session,
      }
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Reclama el trámite paso tipo certificado para firma',
  })
  @Patch('/reclamar-certificados')
  async ReclamarPasoTramiteCertificado(
    @Body() body: TramiteReclamoDto,
    @Req() req: Request
  ) {
    const { idsTramiteCertificacion } = body
    const session = this.getSesion(req)
    const idsReclamados: string[] = []
    for (const idTramiteCertificacion of idsTramiteCertificacion) {
      const resultado = await this.transicionCertificadoService.ejecutar(
        'reclamar',
        {
          idTramiteCertificacion,
          session,
        }
      )
      idsReclamados.push(resultado.idTramiteCertificacion)
    }
    return this.success(idsReclamados)
  }

  @ApiOperation({ summary: 'Reasigna el trámite paso a un operador' })
  @ApiParam(TramiteCertificacionUuidDto)
  @ApiBody({ type: ReasignarTramitePasoOperadorDto })
  @Patch('/:idTramiteCertificacion/reasignar')
  async reasignarTramitePasoOperador(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request,
    @Body() body: ReasignarTramitePasoOperadorDto
  ) {
    const { idTramiteCertificacion } = params
    const sesion = this.getSesionEntidad(req)

    const resultado =
      await this.tramiteCertificacionService.reasignarTramitePasoOperador(
        idTramiteCertificacion,
        body,
        sesion
      )

    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Reasigna las agencias de atención de un trámite' })
  @ApiParam(TramiteCertificacionUuidDto)
  @ApiBody({ type: ReasignacionAgenciaDto })
  @Patch('/:idTramiteCertificacion/reasignar-agencias')
  async reasignarAgencias(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request,
    @Body() body: ReasignacionAgenciaDto
  ) {
    const { idTramiteCertificacion } = params
    const session = this.getSesionEntidad(req)

    const resultado = await this.tramiteCertificacionService.reasignarAgencias(
      {
        idTramiteCertificacion,
        idAgencias: body.idAgencias,
      },
      session
    )

    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Obtiene el recorrido de un trámite paso' })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get('/obtener-recorrido/:idTramiteCertificacion')
  async optenerRecorridoDeUnTramite(
    @Req() req: Request,
    @Param() params: TramiteCertificacionUuidDto
  ) {
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerRecorridoDeUnTramiteCertificacion(
        params.idTramiteCertificacion,
        session
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Continua con el pago de un trámite' })
  @ApiParam(TramiteCertificacionUuidDto)
  @Patch('/:idTramiteCertificacion/continuar-pago-exitoso')
  async continuarPagoExitoso(
    @Req() req: Request,
    @Param() params: TramiteCertificacionUuidDto
  ) {
    const { idTramiteCertificacion } = params
    const session = this.getSesion(req)

    const respuesta = await this.transicionPagoService.ejecutar('continuar', {
      idTramiteCertificacion,
      session,
    })
    return this.success(respuesta)
  }

  @ApiOperation({ summary: 'Realiza la acción de pago de un trámite' })
  @ApiParam(TramiteCertificacionUuidDto)
  @Post('/:idTramiteCertificacion/pagar')
  async pagarTramite(
    @Req() req: Request,
    @Param() params: TramiteCertificacionUuidDto
  ) {
    const { idTramiteCertificacion } = params
    const session = this.getSesion(req)
    const resultado = await this.transicionPagoService.ejecutar('pagar', {
      idTramiteCertificacion,
      session,
    })
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Obtiene el estado actual del pago' })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get('/:idTramiteCertificacion/estado-pago')
  async obtenerEstadoPago(@Param() params: TramiteCertificacionUuidDto) {
    const { idTramiteCertificacion } = params
    const resultado = await this.tramitePpeService.obtenerEstadoPago(
      idTramiteCertificacion
    )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Verifica el estado actual del pago' })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get('/:idTramiteCertificacion/verificar-estado-pago')
  async verificarEstadoPago(@Param() params: TramiteCertificacionUuidDto) {
    const { idTramiteCertificacion } = params
    const resultado = await this.tramitePpeService.verificarEstadoPago(
      idTramiteCertificacion
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Lista las bitácoras segun idTramiteCertificacion',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @ApiQuery({
    type: PaginacionQueryDto,
  })
  @Get('/:idTramiteCertificacion/bitacoras')
  async obtenerBitacoras(
    @Req() req,
    @Query() paginacionQueryDto: PaginacionQueryDto,
    @Param() params: TramiteCertificacionUuidDto
  ) {
    const session = this.getSesion(req)
    const resultado = await this.tramiteCertificacionService.obtenerBitacoras(
      session,
      params.idTramiteCertificacion,
      paginacionQueryDto
    )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary:
      'Lista los archivos de tipo certificado que se hallan generado en el transcurso del trámite',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get('/:idTramiteCertificacion/ver-certificados-pdf')
  async ObteneraArchivosCertificado(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerArchivosCertificadoDeUnTramiteCertificacion(
        params.idTramiteCertificacion,
        session
      )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los certificados pdf de varios trámites certificación',
  })
  @ApiBody({
    type: ObtenerCertificadosPdfDto,
  })
  @Post('/firmar/certificados-pdf')
  async ObtenerCertificadosPdfFirmar(
    @Req() req: Request,
    @Body() body: ObtenerCertificadosPdfDto
  ) {
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerCertificadosFirmarPorIds(
        body.idsTramiteCertificacion,
        session
      )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los certificados pdf de varios trámites certificación',
  })
  @ApiBody({
    type: ObtenerCertificadosPdfDto,
  })
  @Post('/firmar/certificados-pdf/:idTramiteCertificacion')
  @UseInterceptors(FileInterceptor('file'))
  async GuardarCertificadosPdfFirmar(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: process.env.MAX_SIZE_FILE_DOCS
              ? Number(process.env.MAX_SIZE_FILE_DOCS)
              : 5 * 1024 * 1024,
          }),
          new MagicNumberValidator({
            fileTypes: ['pdf'],
          }),
        ],
      })
    )
    file: Express.Multer.File
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    return await this.transicionCertificadoService.ejecutar('firmar', {
      idTramiteCertificacion,
      file,
      session,
    })
  }

  @ApiOperation({
    summary: 'Lista de pasos de tipo formulario del trámite certificación',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get('/:idTramiteCertificacion/pasos-formulario')
  async obtenerFormulariosPasos(@Param() params: TramiteCertificacionUuidDto) {
    const resultado =
      await this.tramiteCertificacionService.obtenerPasosFormulario(
        params.idTramiteCertificacion
      )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Reintenta el paso de un trámite certificación',
  })
  @ApiBody({ type: TramitePasoUuidDto })
  @Post('/reintentar/paso')
  async ReintentarPaso(@Body() body: TramitePasoUuidDto, @Req() req: Request) {
    const idTramitePaso = body.idTramitePaso
    const usuarioAuditoria = this.getUser(req)
    const resultado = await this.tramiteCertificacionService.reintentarPaso(
      idTramitePaso,
      usuarioAuditoria
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Lista los trámites fallidos',
  })
  @ApiQuery({ type: TramitePasoUuidDto })
  @Get('/tramites/fallidos')
  async listarTramitesFallidos(
    @Query() paginacionQueryDto: FiltroTramiteFallidoDto,
    @Req() req: Request
  ) {
    const session = this.getSesionEntidad(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerTramitesFallidosBandeja(
        paginacionQueryDto,
        session
      )
    return this.successListRows(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene documento pdf del paso trámite',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get('/:idTramiteCertificacion/formulario-pdf')
  async obtenerDocumentosFirmar(@Param() param: TramiteCertificacionUuidDto) {
    const resultado =
      await this.tramiteCertificacionService.obtenerDocumentosFirmar(
        param.idTramiteCertificacion
      )
    return this.success(resultado)
  }

  @ApiOperation({ summary: 'Firmar el formulario' })
  @ApiParam({
    name: 'idTramiteCertificacion',
    type: TramiteCertificacionUuidDto,
  })
  @Patch('/:idTramiteCertificacion/firmar')
  @UseInterceptors(FileInterceptor('file'))
  async firmarFormulario(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: process.env.MAX_SIZE_FILE_DOCS
              ? Number(process.env.MAX_SIZE_FILE_DOCS)
              : 5 * 1024 * 1024,
          }),
          new MagicNumberValidator({
            fileTypes: ['pdf'],
          }),
        ],
      })
    )
    file: Express.Multer.File
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    const resultado = await this.transicionFormularioService.ejecutar(
      'firmar',
      {
        idTramiteCertificacion,
        file,
        session,
      }
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Lista los trámites de las bandejas del solicitante',
  })
  @ApiQuery({
    type: TramiteBandejasDto,
  })
  @Get('/mis-tramites/bandejas')
  async ListarTramitesBandejasSolicitante(
    @Query() queryDto: TramiteBandejasDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.obtenerCantidadTramitesBandeja(
        session
      )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene observaciones de un trámite certificación',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get(':idTramiteCertificacion/observaciones')
  async obtenerObservacionesDelTramite(
    @Param() param: TramiteCertificacionUuidDto
  ) {
    const resultado =
      await this.tramiteObservaconService.obtenerObservacionesDeUnTramiteCertificacion(
        param.idTramiteCertificacion
      )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene información del trámite certificación',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get(':idTramiteCertificacion/info')
  async obtenerInformacionTramiteCertificacion(
    @Param() param: TramiteCertificacionUuidDto
  ) {
    const resultado = await this.tramiteCertificacionService.buscarPorId(
      param.idTramiteCertificacion
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Obtiene los trámites de los solicitantes para hacer seguimiento',
  })
  @ApiQuery({ type: FiltroTramiteSeguimientoDto })
  @Get('seguimiento')
  async obtenerTramiteCertificacionSeguimiento(
    @Req() req: Request,
    @Query() filtroDto: FiltroTramiteSeguimientoDto
  ) {
    const idEntidad = this.getEntidadObligatoria(req)
    const res =
      await this.tramiteCertificacionService.obtenerTramiteCertificacionSeguimiento(
        idEntidad,
        filtroDto
      )
    return this.successListRows(res)
  }

  @ApiOperation({
    summary:
      'Obtiene los trámites de los solicitantes pendientes para firma por token',
  })
  @Get('firmar')
  async obtenerTramiteCertificacionFirmar(
    @Req() req: Request,
    @Query() filtroDto: FiltroTramiteSeguimientoDto
  ) {
    const idEntidad = this.getEntidadObligatoria(req)
    const res =
      await this.tramiteCertificacionService.obtenerTramiteCertificacionFirmar(
        idEntidad,
        filtroDto
      )
    return this.successListRows(res)
  }

  @ApiOperation({
    summary:
      'Lista los archivos de tipo formulario que se hallan generado en el transcurso del trámite',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Get('/:idTramiteCertificacion/formularios')
  async obtenerArchivosFormularioPDF(
    @Param() params: TramiteCertificacionUuidDto
  ) {
    const { idTramiteCertificacion } = params
    const resultado =
      await this.tramiteCertificacionService.obtenerArchivosFormularioPDF(
        idTramiteCertificacion
      )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Libera un paso a un grupo',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Patch('/:idTramiteCertificacion/liberar-ultimo-paso')
  async liberarPasoTramite(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request
  ) {
    const { idTramiteCertificacion } = params
    const session = this.getSesion(req)
    const resultado =
      await this.tramiteCertificacionService.liberarUltimoPasoTramiteCertificacion(
        idTramiteCertificacion,
        session
      )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Salta de un paso erróneo a uno de sus nodos destino',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @ApiBody({
    type: DerivarASiguientePasoDto,
  })
  @Patch('/:idTramiteCertificacion/derivar-siguiente-paso')
  async derivarASiguientePaso(
    @Param() params: TramiteCertificacionUuidDto,
    @Body() body: DerivarASiguientePasoDto,
    @Req() req: Request
  ) {
    const { idTramiteCertificacion } = params
    const session = this.getSesion(req)
    const resultado =
      await this.TramiteSupervisoService.derivarTramiteANodoSiguiente(
        session,
        idTramiteCertificacion,
        body
      )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Salta de un paso erróneo a uno de sus nodos destino',
  })
  @ApiParam(PaginacionQueryDto)
  @ApiBody({ type: ForzarPasoDto })
  @Patch('/:idTramiteCertificacion/forzar-paso/:idTramitePaso')
  async ForzarPaso(
    @Param() params: IdsTramitePasoYTramiCertificacion,
    @Body() body: ForzarPasoDto,
    @Req() req: Request
  ) {
    const { idTramiteCertificacion, idTramitePaso } = params
    const session = this.getSesion(req)
    const resultado = await this.TramiteSupervisoService.forzarTramitePaso(
      session,
      idTramitePaso,
      idTramiteCertificacion,
      body
    )
    return this.successList(resultado)
  }

  @ApiOperation({
    summary: 'Reanuda un trámite pendiente',
  })
  @ApiParam(TramiteCertificacionUuidDto)
  @Post(':idTramiteCertificacion/ejecutar')
  async ejecutarPendiente(
    @Param() params: TramiteCertificacionUuidDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    const resultado = await this.tramiteCertificacionService.ejecutarPendiente(
      session,
      idTramiteCertificacion
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Anulación del trámite certificación',
  })
  @Post(':idTramiteCertificacion/anular')
  async anularCertificado(
    @Param() params: TramiteCertificacionUuidDto,
    @Body() body: AnulacionDto,
    @Req() req: Request
  ) {
    const session = this.getSesion(req)
    const { idTramiteCertificacion } = params
    const resultado = await this.tramiteCertificacionService.anularCertificado(
      session,
      idTramiteCertificacion,
      body
    )
    return this.success(resultado)
  }

  @ApiOperation({
    summary: 'Ejecutar acción de formulario',
  })
  @Post(':idTramiteCertificacion/form-peticiones/:idPeticion')
  async ejecutarAccionFormulario(
    @Param() params: PeticionFormPathParams,
    @Body() body: PeticionAccionDto,
    @Req() req: Request
  ) {
    const usuarioAuditoria = this.getUser(req)
    const { idTramiteCertificacion, idPeticion } = params
    const resultado =
      await this.tramiteFormularioService.ejecutarAccionDinamica(
        idPeticion,
        idTramiteCertificacion,
        body,
        usuarioAuditoria
      )
    return this.success(resultado)
  }

  @ApiOperation({
    summary:
      'Obtiene opciones dinámicas de servicios externos para el formulario',
  })
  @ApiBody({ type: PeticionOpcionesDto })
  @Post(':idTramiteCertificacion/form-peticiones/:idPeticion/opciones')
  async obtenerOpcionesFormulario(
    @Param() params: PeticionFormPathParams,
    @Body() request: PeticionOpcionesDto,
    @Req() req: Request
  ) {
    const { idTramiteCertificacion, idPeticion } = params
    const usuarioAuditoria = this.getUser(req)
    const resultado =
      await this.tramiteFormularioService.obtenerOpcionesDinamicas(
        idPeticion,
        idTramiteCertificacion,
        request,
        usuarioAuditoria
      )
    return this.success(resultado)
  }
}
