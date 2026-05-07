import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { EntityManager } from 'typeorm'

import { TramiteCertificacionRepository } from '../repository/tramite-certificacion.repository'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { TramiteCertificacion } from '../entity/tramite-certificacion.entity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import {
  EstadoCertificado,
  EstadoFormulario,
  EstadoIop,
  estadosBandejaOperador,
  filtrosBandejaSolicitante,
  TiposNodosAExcluirParaSolicitante,
  TipoTramiteArchivoEnum,
  TramiteArchivoEstado,
  TramiteCertificacionEstado,
  TramiteCertificacionTipo,
  TramitePasoEstado,
} from '../constants'
import { Messages } from '../../../common/constants/response-messages'
import { TramitePasoService } from './tramite-paso.service'
import { SesionDto, SesionEntidadDto } from '@/common/dto/sesion.dto'
import { NodoTipo } from '@/application/flujo/constant'
import { BaseService } from '../../../common/base'
import {
  EMPTY_STRING,
  SOCKET_EVENTS,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import {
  ListadoBandeja,
  ResponsePasoTramiteCertificacion,
  responseTramitePaso,
} from '@/application/flujo/dto/nodoYPasoActual.dto'
import { UsuarioRolRepository } from '@/core/authorization/repository/usuario-rol.repository'
import { RolEnum } from '@/core/authorization/rol.enum'
import { GrupoRepository } from '@/core/usuario/repository/grupo.repository'
import { NodoService } from '@/application/flujo/service/nodo.service'
import { TramiteArchivoService } from './tramite-archivo.service'
import { BitacoraTramiteService } from './bitacora-tramite.service'
import { FlujoService } from '@/application/flujo/service/flujo.service'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { RUN_MOTOR, TramiteMotorService1 } from './motor/tramite-motor.service'
import { socktService } from '@/core/events/service/socket.service'
import { TramitePasoOperadorService } from './tramite-paso-operador.service'
import { TransaccionOpcional } from '@/common/decorators/transaccion.decorator'
import { TramitePaso } from '../entity/tramite-paso.entity'
import { Process, Processor } from '@nestjs/bull'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { ConexionService } from '@/application/flujo/service/conexion.service'
import { UsuarioRol } from '@/core/authorization/entity/usuario-rol.entity'
import { UsuarioRolService } from '@/core/authorization/service/usuario-rol.service'
import dayjs from 'dayjs'
import { funcAuxPuedeVerPaso } from '../util/Acceso'
import { TramiteArchivo } from '../entity/tramite-archivo.entity'
import { TramiteService } from './tramite.service'
import { TramiteObservacionService } from './tramite-obsercacion.service'
import { TramiteNotificacionService } from './tramite-notificacion.service'
import { ArchivoBase64 } from '@/application/entidad/dtos'
import { FlujoRepository } from '@/application/flujo/repository'
import {
  ActualizarTramiteCertificacionDto,
  ActualizarTramitePasoDto,
  CrearTramitePasoOperadorDto,
  FiltroTramiteFallidoDto,
  FiltroTramiteSeguimientoDto,
  PaginacionTramiteDto,
  ReasignarTramitePasoOperadorDto,
  TipoTramiteCertificacionDto,
} from '../dto'
import { CierreRepository } from '@/application/entidad/repository'
import { AnulacionDto } from '../dto/tramite-certificacion.dto'
import { QRService } from '@/core/external-services/qr-documentos-digitales/qr.service'
import { AsignacionAgenciaService } from './asignacion-agencia.service'
import { AsignacionAgenciaDto } from '../dto/tramite-entidad.dto'
import { RefDto } from '@/application/entidad/dtos/cifrado.dto'
import { UsuarioService } from '@/core/usuario/service/usuario.service'

@Injectable()
@Processor(`${process.env.CRON_QUEUE}`)
export class TramiteCertificacionService extends BaseService {
  constructor(
    @Inject(TramiteCertificacionRepository)
    private readonly tramiteCertificacionRepository: TramiteCertificacionRepository,
    @Inject(FlujoRepository)
    private readonly flujoRepository: FlujoRepository,
    @Inject(CierreRepository)
    private readonly cierreRepository: CierreRepository,
    @Inject(UsuarioRolRepository)
    private readonly UsuarioRolRepository: UsuarioRolRepository,
    @Inject(GrupoRepository)
    private readonly grupoRepository: GrupoRepository,
    private readonly bitacoraTramiteService: BitacoraTramiteService,
    private readonly tramitePasoService: TramitePasoService,
    private readonly formularioService: FormularioService,
    private readonly entidadService: EntidadService,
    private readonly nodoService: NodoService,
    private readonly tramiteArchivoService: TramiteArchivoService,
    private readonly flujoService: FlujoService,
    private readonly tramitePasoOperadorService: TramitePasoOperadorService,
    private readonly conexionService: ConexionService,
    private readonly usuarioRolService: UsuarioRolService,
    private readonly eventEmitter: EventEmitter2,
    private readonly socketService: socktService,
    private readonly tramiteMotorService: TramiteMotorService1,
    private readonly tramiteService: TramiteService,
    private readonly tramiteObservacionService: TramiteObservacionService,
    private readonly tramiteNotificacionService: TramiteNotificacionService,
    private readonly qrService: QRService,
    private readonly asignacionAgenciaService: AsignacionAgenciaService,
    private readonly usuarioService: UsuarioService
  ) {
    super()
  }

  private nodoFake = new Nodo({ tipo: 'fake', nombre: 'Procesar' })

  private crearPasoFake(pasoActual: TramitePaso) {
    const pasoFake = new TramitePaso({
      nodo: this.nodoFake,
      estadoBandeja: pasoActual.estadoBandeja,
      estadoEditable: pasoActual.estadoEditable,
    })
    const pasoActualFake: responseTramitePaso = {
      componente: null,
      detalle: null,
      editable: false,
      tramiteArchivos: null,
      tramitePaso: pasoFake,
    }
    return pasoActualFake
  }

  async crear(
    idTramite: string,
    infoTipo: TipoTramiteCertificacionDto,
    sesion: SesionEntidadDto
  ) {
    const { tipo, idFlujo, idRectificacion } = infoTipo
    const op = async (transaccion: EntityManager) => {
      const tramite = await this.tramiteService.buscarPorId(
        idTramite,
        transaccion
      )

      if (idRectificacion) {
        const tramiteRectificado =
          await this.tramiteCertificacionRepository.buscarPorId(
            idRectificacion,
            transaccion
          )

        if (tramiteRectificado?.idTramiteRectificacion) {
          throw new PreconditionFailedException(
            'Solo se puede rectificar el trámite principal'
          )
        }
      }

      const esTest = tipo === TramiteCertificacionTipo.TEST
      if (esTest && !idFlujo) {
        throw new PreconditionFailedException(
          'No se encontró el id del flujo para hacer test'
        )
      }
      if (esTest && sesion.nombreRol !== RolEnum.ADMINISTRADOR_UNIDAD) {
        throw new PreconditionFailedException(
          'No tienes permiso para crear trámites de prueba-test'
        )
      }
      const flujo =
        esTest && idFlujo
          ? await this.flujoService.buscarPorId(
              idFlujo,
              tramite.idEntidad,
              transaccion
            )
          : await this.flujoService.buscarPorIdTramite(
              tramite.id,
              idRectificacion ? true : false,
              transaccion
            )

      const nodoInicio = await this.nodoService.obtenerNodoInicioDeUnFlujo(
        flujo.id,
        transaccion
      )

      const tramiteCertificacion = new TramiteCertificacion()
      tramiteCertificacion.idTramite = flujo.idTramite
      tramiteCertificacion.idFlujo = flujo.id
      tramiteCertificacion.tipo = tipo
      tramiteCertificacion.estado = TramiteCertificacionEstado.BORRADOR
      tramiteCertificacion.idUsuarioSolicitante = sesion.usuarioAuditoria
      tramiteCertificacion.idEntidadActual = tramite.idEntidad
      tramiteCertificacion.idTramiteRectificacion = idRectificacion

      const nuevoTramiteCertificacion =
        await this.tramiteCertificacionRepository.crear(
          tramiteCertificacion,
          sesion.usuarioAuditoria,
          transaccion
        )
      const infoTramiteCertificacion =
        await this.obtenerInfoTramiteCertificacion(
          nuevoTramiteCertificacion.id,
          transaccion
        )

      const inicio = await this.tramiteMotorService.procesarInicio(
        nodoInicio,
        infoTramiteCertificacion.tramiteCertificacion,
        transaccion
      )

      if (!inicio?.idNodoSiguiente)
        throw new PreconditionFailedException('No se pudo iniciar el trámite')

      return {
        tramiteCertificacion: inicio?.tramiteCertificacion,
        idNodoSiguiente: inicio?.idNodoSiguiente,
      }
    }

    const newTramiteCertificacion =
      await this.tramiteCertificacionRepository.runTransaction(op)

    this.eventEmitter.emit(
      RUN_MOTOR,
      newTramiteCertificacion.idNodoSiguiente,
      newTramiteCertificacion.tramiteCertificacion
    )
    return newTramiteCertificacion.tramiteCertificacion.id
  }

  async actualizar(
    idTramiteCertificacion: string,
    tramiteCertificacionDto: ActualizarTramiteCertificacionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    return await this.tramiteCertificacionRepository.actualizar(
      idTramiteCertificacion,
      tramiteCertificacionDto,
      usuarioAuditoria,
      transaccion
    )
  }

  async listar(
    paginacionQueryDto: PaginacionQueryDto,
    idTramite: string,
    transaccion?: EntityManager
  ) {
    const resultado = await this.tramiteCertificacionRepository.listar(
      paginacionQueryDto,
      idTramite,
      transaccion
    )
    if (resultado.length > 0) return resultado
    return [[], 0] as [TramiteCertificacion[], number]
  }

  async obtenerPorId(idTramiteCertificacion: string) {
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.obtenerPorId(
        idTramiteCertificacion
      )

    return tramiteCertificacion
  }

  async buscarPorId(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    if (!tramiteCertificacion)
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_CERTIFICACION)

    return tramiteCertificacion
  }

  async buscarPorCodigoTransaccion(
    codigoTransaccion: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorCodigoTransaccion(
        codigoTransaccion,
        transaccion
      )

    if (!tramiteCertificacion)
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_CERTIFICACION)

    return tramiteCertificacion
  }

  async obtenerPasoActual(
    session: SesionDto,
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const { usuarioRol, tramiteCertificacion } =
      await this.validarAccesoAtramite(
        session,
        idTramiteCertificacion,
        transaccion
      )
    const esTest = tramiteCertificacion.tipo === TramiteCertificacionTipo.TEST
    const idEntidad = tramiteCertificacion.tramite.entidad.id

    const pasoActual = tramiteCertificacion.tramitePasoActual

    const editable =
      pasoActual.idUsuarioRol === usuarioRol.id &&
      pasoActual.estadoBandeja !== StatusBandejaTramitePaso.CONCLUIDO

    const pasosAnteriores = await this.obtenerPasosConcluidos(
      tramiteCertificacion,
      usuarioRol,
      transaccion
    )

    const nodosFuturos = await this.obtenerPasosFuturos(
      pasoActual.nodo.id,
      usuarioRol
    )

    const tieneObservacionesActivas =
      await this.tramiteObservacionService.tieneObservacionesActivas(
        idTramiteCertificacion,
        transaccion
      )

    const response: ResponsePasoTramiteCertificacion = {
      idTramiteCertififcacion: idTramiteCertificacion,
      camino: tramiteCertificacion.camino,
      codigo: tramiteCertificacion.codigo,
      tieneObservaciones: tieneObservacionesActivas,
      tramite: {
        id: tramiteCertificacion.tramite.id,
        nombre: tramiteCertificacion.tramite.nombre,
        descripcion: tramiteCertificacion.tramite.descripcion,
        idEntidadRaiz: idEntidad,
      },
      tramitePasoActual:
        usuarioRol.rol.rol === RolEnum.SOLICITANTE &&
        TiposNodosAExcluirParaSolicitante.includes(pasoActual.nodo.tipo)
          ? this.crearPasoFake(pasoActual) //si el paso actual es un automático y es solicitante se le retorna un paso fake
          : {
              tramitePaso: pasoActual,
              tramiteArchivos: null,
              componente: null,
              detalle: null,
              editable: editable,
            },
      pasosAnteriores: pasosAnteriores,
      nodosFuturos:
        nodosFuturos.nodosFuturos.length === 0 && !nodosFuturos.esUltimoNodo
          ? [this.nodoFake]
          : nodosFuturos.nodosFuturos,
      esTest: esTest,
    }
    return response
  }

  async obtenerTramitePasoDetalle(
    idTramiteCertificacion: string,
    idPasoTramite: string,
    session: SesionDto
  ) {
    const arrayTiposNodoDocumentos = [
      NodoTipo.FORM,
      NodoTipo.CERTIFICADO,
      NodoTipo.PPE,
    ]
    const { usuarioRol, tramiteCertificacion } =
      await this.validarAccesoAtramite(session, idTramiteCertificacion)

    const tramitePaso =
      await this.tramitePasoService.obtenerInfoPasoPorId(idPasoTramite)

    const esElPasoActual =
      tramitePaso.id === tramiteCertificacion.tramitePasoActual.id

    const editable =
      tramitePaso.idUsuarioRol === usuarioRol.id &&
      esElPasoActual &&
      tramitePaso.estadoBandeja !== StatusBandejaTramitePaso.CONCLUIDO

    const idEntidad = tramiteCertificacion.tramite.entidad.id
    const contenidoDetalle = await this.obtenerContenidoYDetalle(
      idEntidad,
      tramitePaso
    )

    let tramiteArchivo: TramiteArchivo | null = null
    if (tramitePaso.nodo.tipo === NodoTipo.FORM) {
      tramiteArchivo =
        await this.tramiteArchivoService.obtenerArchivosPorTipoPorIdPaso(
          tramitePaso?.id as string,
          TipoTramiteArchivoEnum.FORMULARIO_PDF
        )
    }
    const puedeVerPaso = funcAuxPuedeVerPaso(
      tramiteCertificacion,
      tramitePaso,
      usuarioRol
    )
    const visible =
      arrayTiposNodoDocumentos.includes(tramitePaso.nodo.tipo) &&
      puedeVerPaso &&
      !esElPasoActual

    const respuestaTramitePaso: responseTramitePaso = {
      componente: editable || visible ? contenidoDetalle.componente : null,
      detalle: editable || visible ? contenidoDetalle.detalle : null,
      editable: editable,
      tramiteArchivos: tramiteArchivo,
      tramitePaso: tramitePaso,
      visible: visible,
    }
    return respuestaTramitePaso
  }

  async obtenerPasosFuturos(idNodo: string, usuarioRol: UsuarioRol) {
    const nodosFuturos: Nodo[] = []
    let esUltimoNodo = false
    const conexiones =
      await this.conexionService.obtenerConexionesDeUnNodo(idNodo)
    if (conexiones.length > 1 || conexiones.length === 0) {
      esUltimoNodo = conexiones.length === 0
      return { nodosFuturos, esUltimoNodo }
    }
    let sw = false
    let idNodoActual = conexiones[0].destino
    while (sw === false) {
      const nodo = await this.nodoService.buscarPorId(idNodoActual)
      if (
        (!TiposNodosAExcluirParaSolicitante.includes(nodo.tipo) &&
          usuarioRol.rol.rol === RolEnum.SOLICITANTE) ||
        usuarioRol.rol.rol === RolEnum.OPERADOR
      ) {
        nodosFuturos.push(nodo)
      }

      const conexiones =
        await this.conexionService.obtenerConexionesDeUnNodo(idNodoActual)

      if (conexiones.length > 1 || conexiones.length === 0) {
        esUltimoNodo = conexiones.length === 0
        sw = true
        break
      }
      idNodoActual = conexiones[0].destino
    }
    return { nodosFuturos, esUltimoNodo }
  }

  async obtenerTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
    if (!tramiteCertificacion) {
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_CERTIFICACION)
    }
    return tramiteCertificacion
  }

  async eliminar(idTramiteCertificacion: string, usuarioAuditoria: string) {
    const op = async (transaccion: EntityManager) => {
      const tramiteCertificacion = await this.obtenerTramiteCertificacion(
        idTramiteCertificacion,
        transaccion
      )
      if (!tramiteCertificacion) {
        throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_CERTIFICACION)
      }

      if (tramiteCertificacion.idUsuarioSolicitante !== usuarioAuditoria) {
        throw new NotFoundException('La solicitud no te pertenece')
      }
      await this.tramiteCertificacionRepository.inactivarTramiteCertificacion(
        tramiteCertificacion.id,
        usuarioAuditoria,
        transaccion
      )
      this.socketService.emitir(SOCKET_EVENTS.TRAMITE.ELIMINADO, {
        ius: tramiteCertificacion.idUsuarioSolicitante,
      })
      return { id: tramiteCertificacion.id }
    }
    return await this.tramiteCertificacionRepository.runTransaction(op)
  }

  async obtenerTramitesSolictanteBandeja(
    paginacionQueryDto: PaginacionTramiteDto,
    session: SesionDto
  ) {
    const desdeHasta = paginacionQueryDto.desdeHasta
    if (desdeHasta) {
      if (desdeHasta.split(' ')[1] < desdeHasta.split(' ')[0]) {
        throw new PreconditionFailedException(
          'La fecha de fin no puede ser menor a la fecha de inicio'
        )
      }
    }
    const usuarioRol = await this.UsuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum
    )
    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }
    const tramitesDelSolicitante =
      await this.tramiteCertificacionRepository.bandejaMisSolicitudesSolicitante(
        paginacionQueryDto,
        session.usuarioAuditoria
      )
    const datosFormateados: ListadoBandeja[] = []
    for (const tramiteCertificacion of tramitesDelSolicitante[0]) {
      const pasoActual = tramiteCertificacion.tramitePasoActual
      const accion = pasoActual.idUsuarioRol === usuarioRol.id

      datosFormateados.push({
        solicitante: tramiteCertificacion.usuario.persona,
        tramiteCertificacion: tramiteCertificacion,
        tramitePasoActual: tramiteCertificacion.tramitePasoActual,
        nombreEntidad:
          tramiteCertificacion.flujo.tramite.entidad.cierresDescendientes[0]
            .raiz.nombre,
        accion: accion,
        estado: this.obtenerEstadoDelTramite(tramiteCertificacion, pasoActual),
      })
    }
    return [datosFormateados, tramitesDelSolicitante[1]]
  }

  obtenerEstadoDelTramite(
    tramiteCertificacion: TramiteCertificacion,
    tramitePaso: TramitePaso | null
  ) {
    switch (tramiteCertificacion.estado) {
      case TramiteCertificacionEstado.BORRADOR:
        return TramiteCertificacionEstado.BORRADOR
      case TramiteCertificacionEstado.RECHAZADO:
        return TramiteCertificacionEstado.RECHAZADO
      case TramiteCertificacionEstado.OBSERVADO:
        return TramiteCertificacionEstado.OBSERVADO
      case TramiteCertificacionEstado.FINALIZADO:
        return TramiteCertificacionEstado.FINALIZADO
      case TramiteCertificacionEstado.ANULADO:
        return TramiteCertificacionEstado.ANULADO
    }

    if (!tramitePaso) {
      return 'ERROR'
    }

    return tramitePaso.estadoCustom ?? tramitePaso.estadoEditable
  }

  async obtenerTramitesPendientesBandeja(
    paginacionQueryDto: PaginacionTramiteDto,
    session: SesionDto
  ) {
    const esOperador = session.nombreRol === RolEnum.OPERADOR

    const resultado = esOperador
      ? await this.obtenerTramitesOperador(
          'pendientes',
          paginacionQueryDto,
          session
        )
      : await this.obtenerTramitesSolicitante(
          'pendientes',
          paginacionQueryDto,
          session
        )

    return resultado
  }

  async obtenerTramitesSolicitante(
    bandeja: 'pendientes' | 'rechazados' | 'concluidos',
    paginacionQueryDto: PaginacionTramiteDto,
    session: SesionDto
  ): Promise<[any, number]> {
    const usuarioRol = await this.UsuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum
    )
    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const idUsuario = session.usuarioAuditoria
    const { camino, estados } = filtrosBandejaSolicitante[bandeja]

    const tramitesSolicitante =
      await this.tramiteCertificacionRepository.obtenerTramitesSolicitante(
        paginacionQueryDto,
        {
          idUsuario,
          camino,
          estados,
        }
      )

    const tramitesSolicitanteDto = await Promise.all(
      tramitesSolicitante[0].map(async (tramiteCertificacion) => {
        const pasoActual = tramiteCertificacion.tramitePasoActual
        const accion =
          pasoActual.idUsuarioRol === usuarioRol.id ||
          pasoActual.estadoEditable === 'PENDIENTE_EJECUCION'
        const nombreEntidad =
          tramiteCertificacion.tramite.entidad.cierresDescendientes[0].raiz
            .nombre
        const nombreUnidad = tramiteCertificacion.tramite.entidad.nombre

        const { tieneRectificacion, tramiteRectificacionActivo } =
          await this.tieneRectificacion(tramiteCertificacion)
        return {
          id: tramiteCertificacion.id,
          codigo: tramiteCertificacion.codigo,
          nombre: tramiteCertificacion.tramite.nombre,
          fechaSolicitud: tramiteCertificacion.fechaCreacion,
          estado: this.obtenerEstadoDelTramite(
            tramiteCertificacion,
            pasoActual
          ),
          tieneCertificado: this.tieneCertificado(tramiteCertificacion),
          tieneRectificacion:
            bandeja === 'concluidos' ? tieneRectificacion : undefined,
          tramiteRectificacionActivo:
            bandeja === 'concluidos' ? tramiteRectificacionActivo : undefined,
          idTramite: tramiteCertificacion.tramite.id,
          accion,
          institucion: {
            nombreEntidad,
            nombreUnidad,
          },
          tramitePasoActual: {
            estadoEditable: pasoActual.estadoEditable,
            estadoBandeja: pasoActual.estadoBandeja,
            fechaCreacion: pasoActual.fechaCreacion,
          },
        }
      })
    )

    return [tramitesSolicitanteDto, tramitesSolicitante[1]]
  }

  async obtenerTramitesOperador(
    bandeja: 'pendientes' | 'rechazados' | 'concluidos',
    paginacionQueryDto: PaginacionTramiteDto,
    session: SesionDto
  ): Promise<[any, number]> {
    const usuarioRol = await this.UsuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum
    )

    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const tramitesOperador =
      await this.tramiteCertificacionRepository.obtenerTramitesOperador(
        paginacionQueryDto,
        usuarioRol.id,
        estadosBandejaOperador[bandeja]
      )

    const tramitesOperadorDto = tramitesOperador[0].map(
      (tramiteCertificacion) => {
        const pasoActual = tramiteCertificacion.tramitePasoActual
        const accion = pasoActual.idUsuarioRol === usuarioRol.id
        const {
          nombres,
          primerApellido,
          segundoApellido,
          nroDocumento,
          tipoDocumento,
        } = tramiteCertificacion.usuario.persona

        const {
          estadoCustom,
          estadoEditable,
          estadoBandeja,
          fechaModificacion,
        } = tramiteCertificacion.tramitePasos[0] //Paso del operador

        return {
          id: tramiteCertificacion.id,
          codigo: tramiteCertificacion.codigo,
          nombre: tramiteCertificacion.tramite.nombre,
          fechaSolicitud: tramiteCertificacion.fechaCreacion,
          estado: this.obtenerEstadoDelTramite(
            tramiteCertificacion,
            pasoActual
          ),
          accion: accion,
          solicitante: {
            nombreCompleto: `${nombres} ${primerApellido} ${segundoApellido}`,
            nroDocumento,
            tipoDocumento,
          },
          tramitePasoOperador: {
            estado: estadoCustom ?? estadoEditable,
            estadoBandeja,
            fechaConclusion:
              estadoBandeja === StatusBandejaTramitePaso.CONCLUIDO
                ? fechaModificacion
                : null,
          },
          tramitePasoActual: {
            estadoEditable: pasoActual.estadoEditable,
            estadoBandeja: pasoActual.estadoBandeja,
          },
        }
      }
    )

    return [tramitesOperadorDto, tramitesOperador[1]]
  }

  async obtenerInfoTramiteCertificacion(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
    if (!tramiteCertificacion)
      throw new NotFoundException('No se encontró el trámite certificación')

    const flujo = await this.flujoRepository.buscarPorIdFlujo(
      tramiteCertificacion.idFlujo,
      transaccion
    )
    if (!flujo) throw new NotFoundException('No se encontró el flujo')

    if (!tramiteCertificacion.tramite)
      throw new NotFoundException('No se encontró el trámite')

    if (!tramiteCertificacion.tramite.entidad)
      throw new NotFoundException('No se encontró la entidad del trámite')

    const entidad = await this.entidadService.obtenerArbolEntidad(
      tramiteCertificacion.tramite.idEntidad,
      transaccion
    )

    return {
      tramiteCertificacion,
      flujo,
      idEntidadRaiz: entidad.idRaiz,
    }
  }

  async obtenerTramitesPendientesDerivadosAGruposDeUnUsuario(
    paginacionQueryDto: PaginacionTramiteDto,
    session: SesionEntidadDto
  ): Promise<[any, number]> {
    const usuarioRol = await this.UsuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum
    )
    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const obtenerGruposDeUnUsuario =
      await this.grupoRepository.listarGruposDeUnUsuario(
        session.usuarioAuditoria
      )
    //se retorna vacío poque el usuario no tiene grupos
    if (obtenerGruposDeUnUsuario.length === 0) {
      return [[], 0]
    }

    const gruposIds = obtenerGruposDeUnUsuario.map((grupo) => grupo.id)
    const esUnidadCertificadora =
      await this.entidadService.esUnidadCertificadora(session.idEntidad)

    const tramitesSinAsignacion =
      await this.tramiteCertificacionRepository.obtenerTramitesPendientesDerivadosAGrupos(
        paginacionQueryDto,
        {
          esUnidadCertificadora,
          idEntidad: session.idEntidad,
          idsGrupo: gruposIds,
        }
      )

    const tramitesSinAsignacionDto = tramitesSinAsignacion[0].map(
      (tramiteCertificacion) => {
        const pasoActual = tramiteCertificacion.tramitePasoActual
        const accion = pasoActual.idUsuarioRol === usuarioRol.id
        const {
          nombres,
          primerApellido,
          segundoApellido,
          nroDocumento,
          tipoDocumento,
        } = tramiteCertificacion.usuario.persona

        return {
          id: tramiteCertificacion.id,
          codigo: tramiteCertificacion.codigo,
          nombre: tramiteCertificacion.tramite.nombre,
          fechaSolicitud: tramiteCertificacion.fechaCreacion,
          estado: this.obtenerEstadoDelTramite(
            tramiteCertificacion,
            pasoActual
          ),
          accion: accion,
          solicitante: {
            nombreCompleto: `${nombres} ${primerApellido} ${segundoApellido}`,
            nroDocumento,
            tipoDocumento,
          },
          tramitePasoActual: {
            estadoEditable: pasoActual.estadoEditable,
            estadoBandeja: pasoActual.estadoBandeja,
          },
        }
      }
    )
    return [tramitesSinAsignacionDto, tramitesSinAsignacion[1]]
  }

  async obtenerTramitesConcluidosBandeja(
    paginacionQueryDto: PaginacionTramiteDto,
    session: SesionDto
  ) {
    const esOperador = session.nombreRol === RolEnum.OPERADOR

    const resultado = esOperador
      ? await this.obtenerTramitesOperador(
          'concluidos',
          paginacionQueryDto,
          session
        )
      : await this.obtenerTramitesSolicitante(
          'concluidos',
          paginacionQueryDto,
          session
        )

    return resultado
  }

  private tieneCertificado(tramiteCertificacion: TramiteCertificacion) {
    const estados = [EstadoCertificado.CERTIFICACION_EXITOSA]
    return (
      tramiteCertificacion.tramitePasos.some(
        (tp) =>
          estados.includes(tp.estadoEditable as EstadoCertificado) &&
          tp.estadoBandeja === StatusBandejaTramitePaso.CONCLUIDO
      ) && tramiteCertificacion.estado !== TramiteCertificacionEstado.ANULADO
    )
  }
  async tieneRectificacion(tramiteCertificacion: TramiteCertificacion) {
    const flujosRectificacion =
      await this.flujoRepository.buscarFlujosPorIdTramite(
        tramiteCertificacion.tramite.id
      )

    const tieneFlujoRectificacion = flujosRectificacion.some(
      (fl) => fl.rectificacion
    )
    const idTramiteRectificacion = tramiteCertificacion.idTramiteRectificacion

    // Validación de que no exista un tramite rectificado activo
    let tramiteRectificacionActivo = false
    if (tieneFlujoRectificacion && !idTramiteRectificacion) {
      const existeTramiteRectificadoActivo =
        await this.tramiteCertificacionRepository.buscarRectificadoPorIdTramite(
          tramiteCertificacion.id
        )

      if (existeTramiteRectificadoActivo?.length > 0) {
        tramiteRectificacionActivo = true
      }

      existeTramiteRectificadoActivo
    }
    return {
      tieneRectificacion: tieneFlujoRectificacion && !idTramiteRectificacion,
      tramiteRectificacionActivo: tramiteRectificacionActivo,
    }
  }

  async obtenerPasosConcluidos(
    tramiteCertificacion: TramiteCertificacion,
    usuarioRol: UsuarioRol,
    transaccion?: EntityManager
  ) {
    const tramitePasosAnteriores = await this.obtenerPasosAnteriores(
      tramiteCertificacion.id,
      transaccion
    )
    const arrayTiposNodoDocumentos = [
      NodoTipo.FORM,
      NodoTipo.CERTIFICADO,
      NodoTipo.PPE,
    ]

    const pasosAnterioresReponse: responseTramitePaso[] = []
    for await (const paso of tramitePasosAnteriores) {
      //al solicitante no le mostramos los nodos pasados automáticos
      if (
        TiposNodosAExcluirParaSolicitante.includes(paso.nodo.tipo) &&
        usuarioRol.rol.rol === RolEnum.SOLICITANTE
      ) {
        continue
      }
      //Obtención de detalle de pasos anteriores
      const puedeVerPaso = funcAuxPuedeVerPaso(
        tramiteCertificacion,
        paso,
        usuarioRol
      )
      pasosAnterioresReponse.push({
        componente: null,
        detalle: null,
        tramitePaso: paso,
        editable: false,
        tramiteArchivos: null,
        visible:
          arrayTiposNodoDocumentos.includes(paso.nodo.tipo) && puedeVerPaso,
      })
    }
    return pasosAnterioresReponse
  }

  async obtenerContenidoYDetalle(
    idEntidad: string,
    tramitePaso?: TramitePaso | null,
    transaccion?: EntityManager
  ) {
    const response = { componente: null, detalle: null }
    if (!tramitePaso) {
      return response
    }
    const tipo = tramitePaso.nodo.tipo
    if (NodoTipo.FORM === tipo) {
      return await this.obtenerFormulario(idEntidad, tramitePaso, transaccion)
    }
    return response
  }

  async obtenerFormulario(
    idEntidad: string,
    tramitePaso?: TramitePaso | null,
    transaccion?: EntityManager
  ) {
    const response = { componente: null, detalle: null }
    if (!tramitePaso) {
      return response
    }
    const idPasoTramite = tramitePaso.id
    const idRecurso = tramitePaso.nodo.idRecurso

    const nodoFormulario = await this.formularioService.obtenerPorId(
      idEntidad,
      idRecurso!,
      transaccion
    )
    response.componente = nodoFormulario.contenedor

    if (!idPasoTramite) {
      response.detalle = null
      return response
    }

    const archivosDetallePaso =
      await this.tramiteArchivoService.obtenerArchivosDetalleDeUnTramitePaso(
        idPasoTramite,
        transaccion
      )

    if (!archivosDetallePaso) {
      response.detalle = null
      return response
    }

    response.detalle =
      await this.tramiteArchivoService.obtenerFormDetallePorIdTramitePaso(
        idPasoTramite,
        transaccion
      )
    return response
  }

  async obtenerRecorridoDeUnTramiteCertificacion(
    idTramiteCertificacion: string,
    session: SesionDto
  ) {
    await this.validarAccesoAtramite(session, idTramiteCertificacion)
    const infoTramiteCertificacion = await this.obtenerInfoTramiteCertificacion(
      idTramiteCertificacion
    )
    const flujoBase = await this.nodoService.listarSinConfiguraciones(
      infoTramiteCertificacion.tramiteCertificacion.tramite.entidad.id,
      infoTramiteCertificacion.flujo.id
    )

    //macheamos los pasos del trámite con el flujoBase
    const pasosTramite = await this.tramitePasoService.listar(
      idTramiteCertificacion
    )
    const newResponse = flujoBase.map((nodo) => {
      const pasoNodo = pasosTramite.find((paso) => paso.idNodo === nodo.id)
      let estadoBandeja: StatusBandejaTramitePaso | null = null
      let idPasoTramite: string | null = null
      if (pasoNodo) {
        estadoBandeja = pasoNodo.estadoBandeja
        idPasoTramite = pasoNodo.id
      }
      return {
        ...nodo,
        estadoBandeja: estadoBandeja,
        idPasoTramite: idPasoTramite,
      }
    })
    return newResponse
  }

  async obtenerBitacoras(
    session: SesionDto,
    idTramiteCertificacion: string,
    paginacionQueryDto: PaginacionQueryDto,
    transaccion?: EntityManager
  ) {
    await this.validarAccesoAtramite(
      session,
      idTramiteCertificacion,
      transaccion
    )
    const bitacoras = await this.bitacoraTramiteService.obtenerBitacoras(
      idTramiteCertificacion,
      paginacionQueryDto,
      transaccion
    )

    const tramiteCertificacion = await this.obtenerTramiteCertificacion(
      idTramiteCertificacion,
      transaccion
    )

    for (const bitacora of bitacoras[0]) {
      const nodo = bitacora.tramitePaso.nodo
      if (
        nodo.tipo === NodoTipo.FORM ||
        nodo.tipo === NodoTipo.CERTIFICADO ||
        nodo.tipo === NodoTipo.IOP
      ) {
        const recurso = await this.nodoService.obtenerRecurso(
          nodo,
          tramiteCertificacion.tramite.idEntidad,
          transaccion
        )
        bitacora.tramitePaso.nodo.nombre = recurso.nombre ?? recurso.titulo
      }
    }

    return bitacoras
  }

  async obtenerArchivosCertificadoDeUnTramiteCertificacion(
    idTramiteCertificacion: string,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    const { tramiteCertificacion } = await this.obtenerInfoTramiteCertificacion(
      idTramiteCertificacion,
      transaccion
    )
    //validacion solo pueden solicitar ver el certificado el solicitante del tramite
    // if (
    //   tramiteCertificacion.tramiteCertificacion.idUsuarioSolicitante !==
    //   session.usuarioAuditoria
    // ) {
    //   throw new PreconditionFailedException('No tienes acceso a la información')
    // }
    const pasosTipoCertificado =
      await this.tramitePasoService.obtenerPasosCertificado(
        tramiteCertificacion.id,
        transaccion
      )

    if (pasosTipoCertificado.length === 0) {
      throw new NotFoundException(
        'El tramite no tiene pasos de tipo Certificado'
      )
    }

    const response: ArchivoBase64[] = []
    for await (const pasoCertificado of pasosTipoCertificado) {
      const archivoCertificado =
        await this.tramiteArchivoService.obtenerArchivosTipoCertificadoPorIdPaso(
          pasoCertificado.id,
          transaccion
        )
      if (!archivoCertificado) {
        continue
      }
      response.push(archivoCertificado)
    }
    return response
  }

  async obtenerPasosAnteriores(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const pasosTramiteCertificacion =
      await this.tramitePasoService.obtenerPasosPorIdTramiteCertificacion(
        idTramiteCertificacion,
        transaccion
      )
    const pasosConcluidos = pasosTramiteCertificacion.filter(
      (pasoTramite) =>
        pasoTramite.estadoBandeja === StatusBandejaTramitePaso.CONCLUIDO &&
        pasoTramite.nodo.tipo !== NodoTipo.FIN
    )

    return pasosConcluidos
  }

  async obtenerTramitesRechazadosBandeja(
    paginacionQueryDto: PaginacionTramiteDto,
    session: SesionDto
  ) {
    const esOperador = session.nombreRol === RolEnum.OPERADOR

    const resultado = esOperador
      ? await this.obtenerTramitesOperador(
          'rechazados',
          paginacionQueryDto,
          session
        )
      : await this.obtenerTramitesSolicitante(
          'rechazados',
          paginacionQueryDto,
          session
        )

    return resultado
  }

  async reintentarPaso(
    idTramitePaso: string,
    usuarioAuditoria: string,
    esCron?: boolean
  ) {
    const paso = await this.tramitePasoService.obtenerPorId(idTramitePaso)

    if (!esCron) {
      //validamos si el supervisor pertenece ala unidad del tramite
      await this.validarAccesoAtramite(
        {
          usuarioAuditoria: usuarioAuditoria,
          nombreRol: RolEnum.SUPERVISOR,
          idRol: '-', //solo los supervisores puden reintentar un paso
        },
        paso.idTramiteCertificacion
      )
    }
    if (
      paso.estadoBandeja !== StatusBandejaTramitePaso.ERROR ||
      paso.estado !== TramitePasoEstado.ACTIVO
    ) {
      throw new PreconditionFailedException('No se puede reintentar ese paso')
    }

    const infoTramieCertificacion = await this.obtenerInfoTramiteCertificacion(
      paso.idTramiteCertificacion
    )
    //Cuando se reintenta se crea en la bitácora que paso se esta reintentado
    await this.bitacoraTramiteService.crear(
      { estadoPaso: 'REINTENTO', idTramitePaso: paso.id },
      usuarioAuditoria
    )
    this.eventEmitter.emit(
      RUN_MOTOR,
      paso.idNodo,
      infoTramieCertificacion.tramiteCertificacion,
      true
    )
  }

  async obtenerTramitesFallidosBandeja(
    paginacion: FiltroTramiteFallidoDto,
    session: SesionEntidadDto
  ): Promise<[any, number]> {
    const { usuarioAuditoria, nombreRol, idEntidad } = session
    const usuarioRol =
      await this.UsuarioRolRepository.obtenerPorIdUsuarioYrolYIdEntidad(
        usuarioAuditoria,
        nombreRol as RolEnum,
        idEntidad
      )
    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const esUnidadCertificadora =
      await this.entidadService.esUnidadCertificadora(idEntidad)

    const tramiteFallidosEntidad =
      await this.tramiteCertificacionRepository.obtenerFallidosDeUnaEntidad(
        paginacion,
        {
          esUnidadCertificadora,
          idEntidad,
        }
      )

    const tramitesFallidosDto = tramiteFallidosEntidad[0].map(
      (tramiteCertificacion) => {
        const pasoActual = tramiteCertificacion.tramitePasoActual
        const accion = pasoActual.idUsuarioRol === usuarioRol.id
        const {
          nombres,
          primerApellido,
          segundoApellido,
          nroDocumento,
          tipoDocumento,
        } = tramiteCertificacion.usuario.persona

        return {
          id: tramiteCertificacion.id,
          codigo: tramiteCertificacion.codigo,
          nombre: tramiteCertificacion.tramite.nombre,
          fechaSolicitud: tramiteCertificacion.fechaCreacion,
          fechaModificacion: tramiteCertificacion.fechaModificacion,
          estado: this.obtenerEstadoDelTramite(
            tramiteCertificacion,
            pasoActual
          ),
          accion: accion,
          solicitante: {
            nombreCompleto: `${nombres} ${primerApellido} ${segundoApellido}`,
            nroDocumento,
            tipoDocumento,
          },
          tramitePasoActual: {
            estadoEditable: pasoActual.estadoEditable,
            estadoBandeja: pasoActual.estadoBandeja,
          },
        }
      }
    )

    return [tramitesFallidosDto, tramiteFallidosEntidad[1]]
  }

  async obtenerInfoInicial(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.obtenerInfoInicial(
        idTramiteCertificacion,
        transaccion
      )

    if (!tramiteCertificacion) {
      throw new NotFoundException(Messages.NOT_FOUND_TRAMITE_CERTIFICACION)
    }
    return tramiteCertificacion
  }

  async obtenerPasosFormulario(idTramiteCertificacion: string) {
    const tramiteCertiticacion =
      await this.tramiteCertificacionRepository.obtenerPasosNodos(
        idTramiteCertificacion
      )
    const pasosFormulario = tramiteCertiticacion?.tramitePasos.filter(
      (tramitePaso) =>
        tramitePaso.nodo.tipo === NodoTipo.FORM &&
        tramitePaso.estadoBandeja === StatusBandejaTramitePaso.CONCLUIDO &&
        tramitePaso.estadoEditable === EstadoFormulario.ENVIADO
    )
    return pasosFormulario?.map((pasoFormulario: any) => ({
      id: pasoFormulario.id,
      nodo: {
        id: pasoFormulario.nodo.id,
        nombre: pasoFormulario.nodo.nombre,
        formulario: {
          id: pasoFormulario.nodo.formulario.id,
          nombre: pasoFormulario.nodo.formulario.nombre,
        },
      },
    }))
  }

  async obtenerDocumentosFirmar(idTramiteCertificacion: string) {
    const infoTramiteCertificacion = await this.obtenerInfoInicial(
      idTramiteCertificacion
    )

    const archivo = await this.tramitePasoService.generarFormularioSolicitudPdf(
      infoTramiteCertificacion
    )

    return {
      base64: archivo.formularioPdf.base64,
      nombre: archivo.nombre,
    }
  }

  async obtenerCertificadosFirmarPorIds(
    idsTramiteCertificacion: string[],
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    const certificados: (ArchivoBase64 & {
      idTramiteCertificacion: string
    })[] = []

    for (const idTramiteCertificacion of idsTramiteCertificacion) {
      const infoTramiteCertificacion = await this.obtenerInfoInicial(
        idTramiteCertificacion,
        transaccion
      )

      // Verificación de permisos para la obtención de certificado pdf
      await this.tramitePasoService.validacionAccesoAInformacion(
        infoTramiteCertificacion.idTramitePasoActual,
        session,
        true,
        transaccion
      )

      const certificado =
        await this.tramiteArchivoService.obtenerArchivosTipoCertificadoPorIdPaso(
          infoTramiteCertificacion.idTramitePasoActual,
          transaccion
        )

      if (!certificado) {
        throw new NotFoundException(Messages.NOT_FOUND_CERTIFICATE)
      }

      certificados.push({
        ...certificado,
        idTramiteCertificacion,
      })
    }

    return certificados
  }

  async obtenerCantidadTramitesBandeja(session: SesionDto) {
    const esOperador = session.nombreRol === RolEnum.OPERADOR

    const resultado = esOperador
      ? await this.obtenerCantidadTramitesOperador(session)
      : await this.obtenerCantidadTramitesSolicitante(session)

    return resultado
  }

  async obtenerCantidadTramitesSolicitante(session: SesionDto) {
    const usuarioRol = await this.UsuarioRolRepository.obtenerPorIdUsuarioYrol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum
    )
    if (!usuarioRol) {
      throw new NotFoundException(Messages.INVALID_USER)
    }

    const bandejas = ['pendientes', 'concluidos', 'rechazados']

    const promises = bandejas.map(async (bandeja) => {
      const idUsuario = session.usuarioAuditoria
      const { camino, estados } = filtrosBandejaSolicitante[bandeja]
      return await this.tramiteCertificacionRepository.obtenerCantidadTramitesSolicitante(
        {
          idUsuario,
          camino,
          estados,
        }
      )
    })

    const [pendientes, concluidos, rechazados] = await Promise.all(promises)

    return {
      pendientes,
      concluidos,
      rechazados,
    }
  }

  async obtenerCantidadTramitesOperador(session: SesionDto) {
    const { idEntidad, usuarioAuditoria: idUsuario, nombreRol } = session

    if (!idEntidad) {
      throw new NotFoundException(Messages.EXCEPTION_UNAUTHORIZED)
    }

    const usuarioRol = await this.UsuarioRolRepository.obtenerPorIdUsuarioYrol(
      idUsuario,
      nombreRol as RolEnum
    )
    if (!usuarioRol) {
      throw new NotFoundException('El usuario no cuenta con un rol válido')
    }

    const esUnidadCertificadora =
      await this.entidadService.esUnidadCertificadora(idEntidad)
    const grupos = await this.grupoRepository.listarGruposDeUnUsuario(idUsuario)

    const solicitudesAtencion =
      await this.tramiteCertificacionRepository.obtenerCantidadTramitesSinAsignacion(
        {
          esUnidadCertificadora,
          idEntidad,
          idsGrupo: grupos.map((grupo) => grupo.id),
        },
        false
      )

    const solicitudesFirma =
      await this.tramiteCertificacionRepository.obtenerCantidadTramitesSinAsignacion(
        {
          esUnidadCertificadora,
          idEntidad,
          idsGrupo: grupos.map((grupo) => grupo.id),
        },
        true
      )

    const bandejas = ['pendientes', 'concluidos', 'rechazados', 'para-firma']

    const promises = bandejas.map(async (bandeja) => {
      return await this.tramiteCertificacionRepository.obtenerCantidadTramitesOperador(
        usuarioRol.id,
        estadosBandejaOperador[bandeja]
      )
    })

    const [pendientes, concluidos, rechazados, paraFirma] =
      await Promise.all(promises)

    return {
      solicitudes: solicitudesAtencion + solicitudesFirma,
      solicitudesAtencion,
      solicitudesFirma,
      pendientes,
      concluidos,
      rechazados,
      'para-firma': paraFirma,
    }
  }

  async obtenerTramiteCertificacionSeguimiento(
    idEntidad: string,
    filtroDto: FiltroTramiteSeguimientoDto,
    transaccion?: EntityManager
  ) {
    const esUnidadCertificadora =
      await this.entidadService.esUnidadCertificadora(idEntidad, transaccion)

    const tramites =
      await this.tramiteCertificacionRepository.obtenerTramiteCertificacionSeguimiento(
        filtroDto,
        {
          esUnidadCertificadora,
          idEntidad,
        },
        transaccion
      )

    const tramitesSeguimiento = tramites[0].map((tramite) => {
      const agencias = tramite.tramiteEntidades
      const existeAgencias = agencias.length > 0
      const tramiteEntidades = existeAgencias
        ? agencias.map((agencia) => ({
            id: agencia.idEntidad,
            nombre: agencia.entidad.nombre,
          }))
        : [
            {
              id: tramite.tramite.entidad.id,
              nombre: tramite.tramite.entidad.nombre,
            },
          ]

      return {
        ...tramite,
        tieneCertificado: this.tieneCertificado(tramite),
        esDerivable: esUnidadCertificadora,
        tramiteEntidades,
        tramitePasos: undefined,
      }
    })

    return [tramitesSeguimiento, tramites[1]] as [Array<any>, number]
  }

  async obtenerTramiteCertificacionFirmar(
    idEntidad: string,
    filtroDto: FiltroTramiteSeguimientoDto,
    transaccion?: EntityManager
  ) {
    return await this.tramiteCertificacionRepository.obtenerTramiteCertificacionFirmar(
      idEntidad,
      filtroDto,
      transaccion
    )
  }

  @TransaccionOpcional(TramiteCertificacionRepository)
  async reasignarTramitePasoOperador(
    idTramiteCertificacion: string,
    reasignarTramitePasoOperadorDto: ReasignarTramitePasoOperadorDto,
    sesion: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria, idEntidad } = sesion
    const { idUsuarioRol: idUsuarioRolNuevo, observacion } =
      reasignarTramitePasoOperadorDto

    const tramiteCertificacion = await this.buscarPorId(
      idTramiteCertificacion,
      transaccion
    )

    const usuarioRol = await this.UsuarioRolRepository.buscarPorId(
      idUsuarioRolNuevo,
      transaccion
    )

    if (!usuarioRol) {
      throw new NotFoundException(Messages.NOT_FOUND_USER_ROLE)
    }

    const { id: idTramitePaso, idUsuarioRol } =
      tramiteCertificacion.tramitePasoActual

    if (tramiteCertificacion.idEntidadActual !== idEntidad) {
      throw new BadRequestException(
        'No tienes permisos para reasignar este trámite.'
      )
    }

    if (usuarioRol.idEntidad !== idEntidad) {
      throw new BadRequestException(
        'No se puede reasignar a operadores de otra agencia.'
      )
    }

    if (idUsuarioRol === idUsuarioRolNuevo) {
      throw new ConflictException(Messages.INVALID_REASSIGN)
    }

    if (usuarioRol.rol.rol !== RolEnum.OPERADOR) {
      throw new ConflictException(Messages.NOT_IS_OPERATOR)
    }

    await this.tramitePasoOperadorService.actualizarObservacionInactivar(
      idUsuarioRol!,
      observacion,
      usuarioAuditoria,
      transaccion
    )

    await this.tramitePasoOperadorService.crear(
      {
        idUsuarioRol: idUsuarioRolNuevo,
        idTramitePaso,
      } as CrearTramitePasoOperadorDto,
      usuarioAuditoria,
      transaccion
    )

    return await this.tramitePasoService.actualizar(
      idTramitePaso,
      {
        idUsuarioRol: idUsuarioRolNuevo,
      } as ActualizarTramitePasoDto,
      usuarioAuditoria,
      transaccion
    )
  }

  @TransaccionOpcional(TramiteCertificacionRepository)
  async reasignarAgencias(
    asignacionAgencia: AsignacionAgenciaDto,
    session: SesionEntidadDto,
    transaccion?: EntityManager
  ) {
    const { usuarioAuditoria, idEntidad } = session
    const { idTramiteCertificacion, idAgencias } = asignacionAgencia

    const esUnidadCertificadora =
      await this.entidadService.esUnidadCertificadora(idEntidad, transaccion)
    if (!esUnidadCertificadora) {
      throw new BadRequestException(
        'No tienes permisos para reasignar agencias.'
      )
    }

    const tramiteCertificacion = await this.buscarPorId(
      idTramiteCertificacion,
      transaccion
    )
    const sonEntidadesHijas = await this.entidadService.sonEntidadesHijas(
      idEntidad,
      idAgencias,
      transaccion
    )
    if (!sonEntidadesHijas) {
      throw new BadRequestException(
        'Solo se pueden reasignar a agencias dependientes de la Unidad Certificadora.'
      )
    }

    const tramiteFinalizado =
      tramiteCertificacion.estado === TramiteCertificacionEstado.FINALIZADO
    if (tramiteFinalizado) {
      throw new BadRequestException(
        'No se puede reasignar agencias a un trámite finalizado.'
      )
    }

    const tieneAsignacion =
      !!tramiteCertificacion.tramitePasoActual?.idUsuarioRol
    if (tieneAsignacion) {
      throw new BadRequestException(
        'No se puede reasignar agencias a un trámite asignado'
      )
    }

    const agenciasAtencion =
      await this.asignacionAgenciaService.obtenerAsignaciones(
        idTramiteCertificacion,
        transaccion
      )
    const idsAgencias = agenciasAtencion.map((agencia) => agencia.id)
    await this.asignacionAgenciaService.desasignar(idsAgencias, transaccion)

    await this.asignacionAgenciaService.asignar(
      asignacionAgencia,
      usuarioAuditoria,
      transaccion
    )
  }

  @Process(`${process.env.CRON_IOP_UNAVAILABLE_NAME}`)
  async reintentarNodoIop() {
    this.logger.info(['---------- Se Ejecutara Cron IOP Unavailable-------'])
    const tramites =
      await this.tramiteCertificacionRepository.obtenerTramitesIOP()

    if (tramites.length > 0) {
      for (const tramite of tramites) {
        await this.reintentarPaso(
          tramite.tramitePasoActual.id,
          USUARIO_SISTEMA,
          true
        )
      }
    } else
      this.logger.info(['<-----No hay trámites no disponibles de IOP----->'])
  }

  @Process(`${process.env.CRON_IOP_EXPIRED_NAME}`)
  async notificacionExpirada() {
    this.logger.info(['------ Se Ejecutara Cron IOP Asincrono expirado------'])
    const tramites =
      await this.tramiteCertificacionRepository.obtenerTramitesPendientesNotificacion()

    if (tramites.length > 0) {
      for (const tramite of tramites) {
        const notificacion = tramite.tramitePasoActual.notificacion[0]
        const tiempoEsperaDias = notificacion?.tiempoEspera

        const fechaActual = dayjs()
        const fechaNotificacion = dayjs(notificacion.fechaCreacion)

        const diferenciaDias = fechaActual.diff(fechaNotificacion, 'day')

        this.logger.info({
          idTramitePaso: tramite.tramitePasoActual.id,
          fechaActual: fechaActual.format('YYYY-MM-DD HH:mm:ss'),
          fechaNotificacion: fechaNotificacion.format('YYYY-MM-DD HH:mm:ss'),
        })
        if (diferenciaDias >= tiempoEsperaDias) {
          this.logger.info('<-----Notificación Expirada----->')
          await this.tramitePasoService.actualizar(
            tramite.tramitePasoActual.id,
            {
              estadoEditable: EstadoIop.NOTIFICACION_EXPIRADA,
              estadoBandeja: StatusBandejaTramitePaso.ERROR,
            },
            USUARIO_SISTEMA
          )
        }
      }
    } else this.logger.info(['<-----No hay trámites expirados de IOP----->'])
  }

  async obtenerArchivosFormularioPDF(idTramiteCertificacion: string) {
    const archivos = await this.tramiteArchivoService.obtenerArchivosFormulario(
      idTramiteCertificacion
    )

    return archivos
  }

  async liberarUltimoPasoTramiteCertificacion(
    idTramiteCertificacion: string,
    session: SesionDto
  ) {
    const op = async (transaccion: EntityManager) => {
      const tramiteCertificacion = await this.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
      const esUnidadCertificadora =
        await this.entidadService.esUnidadCertificadora(
          session.idEntidad!,
          transaccion
        )
      this.validarLiberarPasoActual(
        tramiteCertificacion,
        esUnidadCertificadora,
        session
      )
      await this.liberarPasoActual(tramiteCertificacion, session, transaccion)
    }
    return await this.tramiteCertificacionRepository.runTransaction(op)
  }

  private async liberarPasoActual(
    tramiteCertificacion: TramiteCertificacion,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    const pasoActual = tramiteCertificacion.tramitePasoActual
    const idTramiteCertificacion = tramiteCertificacion.id

    await this.tramitePasoService.actualizar(
      pasoActual.id,
      { estado: TramitePasoEstado.INACTIVO, estadoEditable: 'LIBERADO' },
      session.usuarioAuditoria,
      transaccion
    )

    await this.bitacoraTramiteService.crear(
      { estadoPaso: 'LIBERAR PASO', idTramitePaso: pasoActual.id },
      session.usuarioAuditoria,
      transaccion
    )

    const newPasoActual = await this.tramitePasoService.crear(
      {
        estadoBandeja: StatusBandejaTramitePaso.PARA,
        idNodo: pasoActual.idNodo,
        idTramiteCertificacion: idTramiteCertificacion,
        estadoEditable: EstadoFormulario.PENDIENTE,
      },
      USUARIO_SISTEMA,
      transaccion
    )
    await this.tramitePasoService.actualizar(
      newPasoActual.id,
      { accion: 'LIBERAR', idGrupo: pasoActual.idGrupo },
      USUARIO_SISTEMA,
      transaccion
    )
    await this.actualizar(
      idTramiteCertificacion,
      {
        idTramitePasoActual: newPasoActual.id,
      },
      USUARIO_SISTEMA,
      transaccion
    )
    return await this.bitacoraTramiteService.crear(
      { estadoPaso: 'LIBERADO', idTramitePaso: newPasoActual.id },
      USUARIO_SISTEMA,
      transaccion
    )
  }

  private validarLiberarPasoActual(
    tramiteCertificacion: TramiteCertificacion,
    esUnidadCertificadora: boolean,
    session: SesionDto
  ) {
    const idEntidadActual = tramiteCertificacion.idEntidadActual
    const pasoActual = tramiteCertificacion.tramitePasoActual

    if (idEntidadActual !== session.idEntidad && !esUnidadCertificadora) {
      throw new BadRequestException(
        'No tienes permisos para liberar este trámite.'
      )
    }

    if (!pasoActual.idUsuarioRol || !pasoActual.idGrupo) {
      throw new BadRequestException(
        'No se puede liberar el paso porque no está asignado a ningún usuario o grupo.'
      )
    }

    if (pasoActual.estadoBandeja === StatusBandejaTramitePaso.CONCLUIDO) {
      throw new BadRequestException('No se puede liberar un paso concluido.')
    }

    if (pasoActual.grupo?.esSolicitante) {
      throw new BadRequestException(
        'No se puede liberar un paso que pertenece al solicitante.'
      )
    }
  }

  async notificacionIop(payload: any, bodyNotificacion: any) {
    const { idTramiteCertificacion, idTramitePaso } = payload

    const tc = await this.obtenerInfoTramiteCertificacion(
      idTramiteCertificacion
    )

    // Valida estructura de la notificación, configurado en el recurso
    const recurso = await this.nodoService.obtenerRecurso(
      tc.tramiteCertificacion.tramitePasoActual.nodo,
      tc.tramiteCertificacion.tramite.idEntidad
    )

    if (
      !this.tramiteNotificacionService.validarEstructura(
        bodyNotificacion,
        recurso.configuracion.notificacion.bodyNotificacion
      )
    ) {
      throw new PreconditionFailedException(
        'La estructura de la notificación no es válida, verifique la configuración del recurso'
      )
    }

    // Validar que paso actual sea igual que el trámite paso
    const valido =
      tc?.tramiteCertificacion?.idTramitePasoActual === idTramitePaso

    if (!valido) {
      throw new PreconditionFailedException(
        'El paso no es el actual del trámite'
      )
    }

    if (valido) {
      await this.tramiteMotorService.notificacionAsincrona(
        tc.tramiteCertificacion,
        idTramitePaso,
        bodyNotificacion
      )
    }

    return true
  }

  async validarAccesoAtramite(
    session: SesionDto,
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const usuarioRol = await this.usuarioRolService.obtenerPorIdUsuarioYRol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum,
      transaccion
    )
    const tramiteCertificacion =
      await this.tramiteCertificacionRepository.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const agencias = await this.asignacionAgenciaService.obtenerAsignaciones(
      idTramiteCertificacion,
      transaccion
    )

    if (!tramiteCertificacion) {
      throw new PreconditionFailedException('No se encontró el trámite')
    }

    //Rol SOLICITANTE
    if (
      tramiteCertificacion.idUsuarioSolicitante === session.usuarioAuditoria
    ) {
      return { usuarioRol, tramiteCertificacion }
    }

    //Rol SUPERVISOR
    if (RolEnum.SUPERVISOR === usuarioRol.rol.rol) {
      const esSupervisorDeAgencia = agencias.some(
        (agencia) => agencia.idEntidad === usuarioRol.idEntidad
      )

      if (agencias.length > 0 && !esSupervisorDeAgencia) {
        throw new PreconditionFailedException('No tiene acceso a este trámite')
      }
      return { usuarioRol, tramiteCertificacion }
    }

    //Rol OPERADOR
    const pasosDelTramiteCertificacion =
      await this.tramitePasoService.obtenerTodosLosPasosPorIdTramiteCertificacionValidacion(
        idTramiteCertificacion,
        transaccion
      )

    const pasoDelUsuario = pasosDelTramiteCertificacion.find(
      (tramitePaso) => tramitePaso.idUsuarioRol === usuarioRol.id
    )

    if (!pasoDelUsuario) {
      throw new NotFoundException('No tiene acceso a este trámite')
    }
    return { usuarioRol, tramiteCertificacion }
  }

  async runTransaction(op: (transaccion: EntityManager) => Promise<any>) {
    return await this.tramiteCertificacionRepository.runTransaction(op)
  }

  async ejecutarPendiente(session: SesionDto, idTramiteCertificacion: string) {
    const { tramiteCertificacion } = await this.validarAccesoAtramite(
      session,
      idTramiteCertificacion
    )
    const pasoActual = tramiteCertificacion.tramitePasoActual

    if (pasoActual.estadoEditable === ('PENDIENTE_EJECUCION' as string)) {
      this.eventEmitter.emit(
        RUN_MOTOR,
        pasoActual.nodo.id,
        tramiteCertificacion
      )
    }

    return true
  }

  async anularCertificado(
    session: SesionDto,
    idTramiteCertificacion: string,
    anulacion: AnulacionDto
  ) {
    const { motivo } = anulacion
    const { tramiteCertificacion } = await this.validarAccesoAtramite(
      session,
      idTramiteCertificacion
    )

    // Obtener los certificados del tramite
    const tramiteAnulacion =
      await this.tramiteCertificacionRepository.obtenerArchivosPorTramiteCertificacion(
        tramiteCertificacion.id
      )

    const pasos = tramiteAnulacion?.tramitePasos
    if (!pasos || pasos.length === 0)
      throw new PreconditionFailedException(
        'No se encontraron pasos para anular'
      )

    // Validar la vigencia de los certificados emitidos
    const hoy = dayjs()
    const algunArchivoExpirado = pasos.some((paso) => {
      const fechaExpiracion = paso.metadata?.vigencia?.fechaExpiracion
      return fechaExpiracion && hoy.isAfter(dayjs(fechaExpiracion), 'day')
    })

    this.logger.info({ algunArchivoExpirado })
    if (algunArchivoExpirado)
      throw new PreconditionFailedException(
        'No se puede anular el trámite, alguno de los certificados expiró'
      )

    const cantidadPasosCertificado =
      await this.tramitePasoService.obtenerCantidadPasosPorTipo(
        tramiteCertificacion.id,
        NodoTipo.CERTIFICADO
      )

    let cantidadAnulados = 0
    for (const paso of pasos) {
      //  Se crea la transacción para anular el paso y sus archivos
      const op = async (transaccion: EntityManager) => {
        await this.anularPasoCertificado(paso, session, motivo, transaccion)
      }
      await this.tramiteCertificacionRepository.runTransaction(op)
      cantidadAnulados++
    }

    const opTramite = async (transaccion: EntityManager) => {
      // actualizar tramite a anulado si se anulo todos los certificados del trámite
      const anulacionCompleta = cantidadAnulados === cantidadPasosCertificado
      if (anulacionCompleta) {
        await this.tramiteCertificacionRepository.actualizar(
          idTramiteCertificacion,
          { estado: TramiteCertificacionEstado.ANULADO },
          session.usuarioAuditoria,
          transaccion
        )
      }
      // Si no se anula todos permanece en finalizado
    }
    await this.tramiteCertificacionRepository.runTransaction(opTramite)

    return true
  }

  async anularPasoCertificado(
    paso: TramitePaso,
    session: SesionDto,
    motivo: string,
    transaccion?: EntityManager
  ) {
    const anulacionPaso: ActualizarTramitePasoDto = {
      estadoEditable: EstadoCertificado.CERTIFICADO_ANULADO,
      metadata: { ...paso.metadata, motivoAnulacion: motivo },
    }

    await this.tramitePasoService.actualizar(
      paso.id,
      anulacionPaso,
      session.usuarioAuditoria,
      transaccion
    )

    const archivos = await paso.tramiteArchivos
    for (const archivo of archivos) {
      await this.tramiteArchivoService.actualizar(
        archivo.id,
        { estado: TramiteArchivoEstado.INACTIVO },
        session.usuarioAuditoria,
        transaccion
      )
      const codigoTransaccion = archivo.metadata.codigoTransaccion
      const qr = await this.qrService.anularQR({ codigoTransaccion })
      if (qr.finalizado) {
        // Cambiar certificado a estado inactivo
        this.logger.info(`Se anuló correctamente el qr del certificado`, {
          codigoTransaccion,
          paso: paso.id,
        })
      }
    }
    return true
  }

  async obtenerCertificadoPorCodigoTransaccion(codigoTransaccion: string) {
    const tramiteArchivo =
      await this.tramiteArchivoService.obtenerArchivoPorCodigoTransaccion(
        codigoTransaccion
      )
    return tramiteArchivo
  }

  async obtenerRefTramite(
    tramiteCertificacion: TramiteCertificacion,
    incluirDatosSolicitante: boolean,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const { catalogoTramite } = tramiteCertificacion.tramite
    const { tipoDocumento, nroDocumento } = tramiteCertificacion.usuario.persona
    const [nroDoc, complemento] = nroDocumento.split('-')

    const { persona } = await this.usuarioService.obtenerPorId(
      usuarioAuditoria,
      transaccion
    )

    const ref: RefDto = {
      idSolicitud: tramiteCertificacion.id,
      codTramite: `${catalogoTramite.idTramite}`,
      nroTramite: tramiteCertificacion.codigo,
      usuario: persona.nroDocumento,
      idEntidadConsumidora: EMPTY_STRING, //El servicio de cifrado define la entidad consumidora
      personas: incluirDatosSolicitante
        ? [
            {
              tipoId: tipoDocumento,
              valorId: nroDoc,
              complemento: complemento,
            },
          ]
        : [],
    }

    return ref
  }
}
