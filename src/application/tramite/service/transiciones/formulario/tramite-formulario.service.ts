import { FormularioService } from '@/application/entidad/service/formulario.service'
import { BaseService } from '@/common/base'
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { TramitePasoService } from '../../tramite-paso.service'
import { NodoService } from '@/application/flujo/service/nodo.service'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import {
  EstadoFormulario,
  TipoTramiteArchivoEnum,
  TramiteAprobacionEstado,
  TramiteArchivoEstado,
  TramiteCertificacionEstado,
  TramiteCertificacionTipo,
} from '@/application/tramite/constants'
import { EntityManager } from 'typeorm'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TextService } from '@/common/lib/text.service'
import { ISolicitudMultiple } from '@/core/external-services/aprobacionCD/types'
import { sha256 } from '@/common/utils/file-upload.utils'
import { AprobacionCDService } from '@/core/external-services/aprobacionCD/aprobacionCD.service'
import { TramiteAprobacionService } from '../../tramite-aprobacion.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { RolEnum } from '@/core/authorization/rol.enum'
import {
  MetadataKey,
  SOCKET_EVENTS,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { FormularioEntradaType } from '../../mapper/types/entradaNodos'
import { MapperService } from '../../mapper/mapper.service'
import { TramiteObservacionService } from '../../tramite-obsercacion.service'
import { fucionarDosDetallesFormulario } from '@/common/utils/mapper'
import { TramitePasoOperadorService } from '../../tramite-paso-operador.service'
import { interpretarEstadoCustom } from '@/common/utils/interprete-estados'
import { SesionDto } from '@/common/dto/sesion.dto'
import { socktService } from '@/core/events/service/socket.service'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { ValidarFormularioService } from '@/application/entidad/service/validar-formulario.service'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import {
  CrearTramitePasoOperadorDto,
  ObservacionDto,
} from '@/application/tramite/dto'
import { PeticionService } from '@/application/entidad/service/peticion.service'
import {
  PeticionAccionDto,
  PeticionOpcionesDto,
} from '@/application/entidad/dtos'
import { TipoPeticionEnum } from '@/application/entidad/constants'
import { FormPeticionService } from '@/application/entidad/service/form-peticion.service'
import { NodoTipo } from '@/application/flujo/constant'

const estadosValidosEdicion = [
  EstadoFormulario.EN_PROCESO,
  EstadoFormulario.VALIDADO,
  EstadoFormulario.SOLICITADO_APROBACION,
  EstadoFormulario.FALLIDO_APROBACION,
  EstadoFormulario.CANCELADO_APROBACION,
]

@Injectable()
export class TramiteFormularioService extends BaseService {
  constructor(
    private formularioService: FormularioService,
    private tramitePasoService: TramitePasoService,
    private nodoService: NodoService,
    private tramiteArchivoService: TramiteArchivoService,
    private readonly tramiteCertificacionService: TramiteCertificacionService,
    private readonly aprobacionCDService: AprobacionCDService,
    private readonly tramiteAprobacionService: TramiteAprobacionService,
    private readonly grupoService: GrupoService,
    private readonly mapperService: MapperService,
    private readonly tramiteObservacionService: TramiteObservacionService,
    private readonly tramitePasoOperadorService: TramitePasoOperadorService,
    private readonly socketService: socktService,
    private readonly firmadorService: FirmadorService,
    private readonly usuarioService: UsuarioService,
    private readonly validarFormularioService: ValidarFormularioService,
    private readonly asignacionAgenciaService: AsignacionAgenciaService,
    private readonly peticionService: PeticionService,
    private readonly formPeticionService: FormPeticionService
  ) {
    super()
  }

  async reclamarTramite(
    idTramiteCertificacion: string,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    this.logger.info([`---------------Reclamar trámite--------------`])
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const agenciasAtencion =
      await this.asignacionAgenciaService.obtenerAsignaciones(
        idTramiteCertificacion,
        transaccion
      )

    this.asignacionAgenciaService.validarAsignacion(
      tramiteCertificacion,
      agenciasAtencion,
      session
    )

    const { usuarioRol, tramitePaso } =
      await this.tramitePasoService.validacionAccesoAInformacion(
        tramiteCertificacion.tramitePasoActual.id,
        session,
        true,
        transaccion
      )

    const gruposDelUsuario = await this.grupoService.listarGruposPorIdUsuario(
      session.usuarioAuditoria,
      transaccion
    )

    const esReclamoValido = gruposDelUsuario.some(
      (grupo) => grupo.id === tramitePaso.idGrupo
    )

    if (!esReclamoValido) {
      throw new NotFoundException('Tu grupo no tiene permisos')
    }

    if (agenciasAtencion.length > 0) {
      await this.tramiteCertificacionService.actualizar(
        idTramiteCertificacion,
        {
          idEntidadActual: session.idEntidad,
        },
        session.usuarioAuditoria,
        transaccion
      )

      const idsAgenciasDesasignar = agenciasAtencion
        .filter((agencia) => agencia.idEntidad !== session.idEntidad)
        .map((agencia) => agencia.id)

      await this.asignacionAgenciaService.desasignar(
        idsAgenciasDesasignar,
        transaccion
      )
    }

    await this.guardarDatosInicialesFormulario(
      idTramiteCertificacion,
      tramitePaso.nodo,
      session.usuarioAuditoria,
      transaccion
    )

    // Guardamos en tramitePasoOperador
    await this.tramitePasoOperadorService.crear(
      {
        idTramitePaso: tramitePaso.id,
        idUsuarioRol: usuarioRol.id,
      } as CrearTramitePasoOperadorDto,
      session.usuarioAuditoria,
      transaccion
    )

    await this.tramitePasoService.actualizar(
      tramitePaso.id,
      {
        idUsuarioRol: usuarioRol.id,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        estadoCustom: interpretarEstadoCustom(
          tramitePaso.nodo.configuracion,
          StatusBandejaTramitePaso.EN_CURSO
        ),
      },
      session.usuarioAuditoria,
      transaccion
    )

    //Notificación
    if (agenciasAtencion.length > 0) {
      agenciasAtencion.forEach((agencia) => {
        this.socketService.emitir(SOCKET_EVENTS.TRAMITE.RECLAMADO, {
          iuc: agencia.idEntidad,
        })
      })
    } else {
      this.socketService.emitir(SOCKET_EVENTS.TRAMITE.RECLAMADO, {
        iuc: tramiteCertificacion.tramite.idEntidad,
      })
    }

    return { idTramiteCertificacion: idTramiteCertificacion }
  }

  async guardaFormulario(
    idTramiteCertificacion: string,
    formDetalle: any,
    session: SesionDto,
    validar: boolean = false,
    transaccion?: EntityManager
  ) {
    this.logger.info([`---------------Guardar Formulario --------------`])
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const { tramitePaso } =
      await this.tramitePasoService.validacionAccesoAInformacion(
        tramiteCertificacion.idTramitePasoActual,
        session,
        false,
        transaccion
      )

    const esEstadoValidoEdicion = estadosValidosEdicion.some(
      (estado) => estado === tramitePaso.estadoEditable
    )

    if (!esEstadoValidoEdicion) {
      throw new BadRequestException(
        `Guardar, no es una acción valida desde el estado ${tramitePaso.estadoEditable}`
      )
    }

    const nodo = await this.nodoService.buscarPorId(
      tramitePaso.idNodo,
      transaccion
    )

    const formulario = await this.formularioService.obtenerFormularioPorId(
      nodo.idRecurso!,
      transaccion
    )

    const validacionParcial = !validar

    const tramiteArchivoFormDetalle =
      await this.tramiteArchivoService.obtenerArchivosDetalleDeUnTramitePaso(
        tramitePaso.id,
        transaccion
      )

    const integridadFormDetalle =
      tramiteArchivoFormDetalle?.metadata?.[MetadataKey.INTEGRITY]

    await this.validarFormularioService.validarReglas(
      formulario.contenedor,
      formDetalle,
      integridadFormDetalle,
      validacionParcial,
      transaccion
    )

    if (!tramiteArchivoFormDetalle) {
      const idTramiteArchivo = TextService.generateUuid()

      const { hash, idEntidadRaiz } =
        await this.formularioService.guardarDetalleFormulario(
          idTramiteArchivo,
          formDetalle,
          {
            idTramiteCertificacion: tramiteCertificacion.id,
            idEntidad: tramiteCertificacion.tramite.entidad.id,
          },
          transaccion
        )

      await this.tramiteArchivoService.crear(
        {
          id: idTramiteArchivo,
          hash: hash,
          idEntidad: idEntidadRaiz,
          idTramiteCertificacion: tramiteCertificacion.id,
          idTramitePaso: tramitePaso.id,
          tipo: TipoTramiteArchivoEnum.FORMULARIO,
          nombre: `${formulario.nombre}.pdf`,
        },
        session.usuarioAuditoria,
        transaccion
      )
    } else {
      const idTramiteArchivo = tramiteArchivoFormDetalle.id

      const { hash } = await this.formularioService.guardarDetalleFormulario(
        idTramiteArchivo,
        formDetalle,
        {
          idTramiteCertificacion: tramiteCertificacion.id,
          idEntidad: tramiteCertificacion.tramite.entidad.id,
          hashArchivoAntiguo: tramiteArchivoFormDetalle.hash, // PARA ELIMINAR ARCHIVO ANTIGUO
        },
        transaccion
      )

      await this.tramiteArchivoService.actualizar(
        idTramiteArchivo,
        { estado: TramiteArchivoEstado.ACTIVO, hash },
        session.usuarioAuditoria,
        transaccion
      )
    }
  }

  async observarFormulario(
    idTramiteCertificacion: string,
    session: SesionDto,
    observacion: ObservacionDto[],
    tipo: string,
    transaccion?: EntityManager
  ) {
    this.logger.info(['---------------Observar Formulario--------------'])
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
    //validacion
    const { tramitePaso } =
      await this.tramitePasoService.validacionAccesoAInformacion(
        tramiteCertificacion.idTramitePasoActual,
        session,
        false,
        transaccion
      )
    await this.tramiteObservacionService.crearObservacion(
      { observacion, tipo },
      tramitePaso.id,
      session.usuarioAuditoria,
      transaccion
    )

    await this.tramiteCertificacionService.actualizar(
      idTramiteCertificacion,
      { estado: TramiteCertificacionEstado.OBSERVADO },
      session.usuarioAuditoria,
      transaccion
    )

    return await Promise.resolve({
      mensage: 'Continuar con accion observar',
    })
  }

  async rechazarFormulario(
    idTramiteCertificacion: string,
    session: SesionDto,
    observacion: ObservacionDto[],
    tipo: string,
    transaccion?: EntityManager
  ) {
    this.logger.info(['---------------Rechazar Formulario--------------'])
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )
    //validacion
    const { tramitePaso } =
      await this.tramitePasoService.validacionAccesoAInformacion(
        tramiteCertificacion.idTramitePasoActual,
        session,
        false,
        transaccion
      )
    await this.tramiteObservacionService.crearObservacion(
      { observacion, tipo },
      tramitePaso.id,
      session.usuarioAuditoria,
      transaccion
    )

    await this.tramiteCertificacionService.actualizar(
      idTramiteCertificacion,
      { estado: TramiteCertificacionEstado.RECHAZADO },
      session.usuarioAuditoria,
      transaccion
    )

    this.socketService.emitir(SOCKET_EVENTS.TRAMITE.RECHAZADO, {
      ius: tramiteCertificacion.idUsuarioSolicitante, //idUsuarioSolicitante
      iuc: session.idEntidad, //idUnidadCertificadora
    })

    return await Promise.resolve({
      mensage: 'Continuar con acción rechazado',
    })
  }

  async continuarFormulario(
    idTramiteCertificacion: string,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    this.logger.info(['---------------Continuar Formulario--------------'])
    await this.tramiteCertificacionService.actualizar(
      idTramiteCertificacion,
      { estado: TramiteCertificacionEstado.ACTIVO },
      session.usuarioAuditoria,
      transaccion
    )

    const infoTramiteCertificacion =
      await this.tramiteCertificacionService.obtenerInfoInicial(
        idTramiteCertificacion,
        transaccion
      )

    //validacion
    const { tramitePaso } =
      await this.tramitePasoService.validacionAccesoAInformacion(
        infoTramiteCertificacion.idTramitePasoActual,
        session,
        false,
        transaccion
      )

    const tramiteArchivoPdf =
      await this.tramiteArchivoService.obtenerArchivosPorTipoPorIdPaso(
        tramitePaso.id,
        TipoTramiteArchivoEnum.FORMULARIO_PDF,
        transaccion
      )

    // Crear documento pdf, si viene por firmado o aprobado ya tiene pdf
    if (!tramiteArchivoPdf) {
      const idTramiteArchivo = TextService.generateUuid()
      this.logger.info(['---------------Generar y guardar pdf--------------'])
      const documento =
        await this.tramitePasoService.generarFormularioSolicitudPdf(
          infoTramiteCertificacion,
          idTramiteArchivo,
          transaccion
        )

      await this.tramiteArchivoService.crear(
        {
          id: idTramiteArchivo,
          idEntidad:
            infoTramiteCertificacion.tramite.entidad.cierresDescendientes[0]
              .idRaiz,
          idTramiteCertificacion: idTramiteCertificacion,
          idTramitePaso: tramitePaso.id,
          tipo: TipoTramiteArchivoEnum.FORMULARIO_PDF,
          hash: documento.formularioPdf.hash,
          nombre: `${documento.nombre}.pdf`,
        },
        session.usuarioAuditoria,
        transaccion
      )
      if (!documento)
        throw new PreconditionFailedException(
          'No se encontró el documento a guardar'
        )
    }

    const esOperador = session.nombreRol === RolEnum.OPERADOR
    if (esOperador) {
      this.socketService.emitir(SOCKET_EVENTS.TRAMITE.CONCLUIDO_OPERADOR, {
        iuo: session.usuarioAuditoria, //idUsuarioOperador
      })
    }

    return await Promise.resolve({
      mensage: 'Continuar con acción continuar',
    })
  }

  async solicitarAprobacionFormulario(
    idTramiteCertificacion: string,
    accessToken: string,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    this.logger.info(['---------------Aprobar Formulario--------------'])
    const uuidDocumento = TextService.generateUuid()

    const infoTramiteCertificacion =
      await this.tramiteCertificacionService.obtenerInfoInicial(
        idTramiteCertificacion,
        transaccion
      )
    //validacion
    const { tramitePaso } =
      await this.tramitePasoService.validacionAccesoAInformacion(
        infoTramiteCertificacion.idTramitePasoActual,
        session,
        false,
        transaccion
      )

    const idTramitePaso = tramitePaso.id

    const tramiteArchivo =
      await this.tramiteArchivoService.obtenerArchivoPorTipoPorIdPaso(
        idTramitePaso,
        TipoTramiteArchivoEnum.FORMULARIO_PDF,
        transaccion
      )

    const idTramiteArchivo = tramiteArchivo?.id
      ? tramiteArchivo.id
      : TextService.generateUuid()
    let documento
    if (tramiteArchivo) {
      // volvemos a generar el formulario y actualizar el hash del documento
      documento = await this.tramitePasoService.generarFormularioSolicitudPdf(
        infoTramiteCertificacion,
        idTramiteArchivo,
        transaccion
      )
      await this.tramiteArchivoService.actualizar(
        idTramiteArchivo,
        { hash: documento.formularioPdf.hash },
        session.usuarioAuditoria,
        transaccion
      )
    } else {
      // se crea el formulario pdf si no existe
      documento = await this.tramitePasoService.generarFormularioSolicitudPdf(
        infoTramiteCertificacion,
        idTramiteArchivo,
        transaccion
      )

      // Se crear tramiteArchivoService
      await this.tramiteArchivoService.crear(
        {
          id: idTramiteArchivo,
          idEntidad:
            infoTramiteCertificacion.tramite.entidad.cierresDescendientes[0]
              .idRaiz,
          idTramiteCertificacion: idTramiteCertificacion,
          idTramitePaso: idTramitePaso,
          tipo: TipoTramiteArchivoEnum.FORMULARIO_PDF,
          hash: documento.formularioPdf.hash,
          nombre: `${documento.nombre}.pdf`,
        },
        session.usuarioAuditoria,
        transaccion
      )
    }

    if (!documento)
      throw new PreconditionFailedException(
        'No se encontró el documento a firmar'
      )

    // Crear registro en tramite aprobacion con codigo uuidDocumento
    const tramiteAprobacion = await this.tramiteAprobacionService.crear(
      {
        uuidDocumento: uuidDocumento,
        idTramiteArchivo: idTramiteArchivo,
      },
      session.usuarioAuditoria,
      transaccion
    )

    const datoAprobar: ISolicitudMultiple = {
      idTramite: TextService.generateUuid(),
      accessToken,
      documentos: [
        {
          tipoDocumento: 'PDF',
          hashDocumento: sha256(documento.formularioPdf.base64),
          descripcion: `Aprobación formulario ${uuidDocumento}`,
          documento: documento?.formularioPdf?.base64,
          uuidDocumento: uuidDocumento, // se crea cada que envia a aprobaciones porque debe ser unico
        },
      ],
    }

    if (infoTramiteCertificacion.tipo === TramiteCertificacionTipo.TEST) {
      // Para test no se envia a aprobaciones, notifica directamente
      await this.procesarNotificacion(
        idTramiteCertificacion,
        {
          codigoOperacion: 'TEST',
          transactionId: 'TEST',
          mensaje: 'TEST',
        },
        { id: tramiteAprobacion.id, idTramiteArchivo },
        TramiteAprobacionEstado.APROBADO,
        session,
        transaccion
      )
      return { finalizado: true }
    }
    const aprobacion =
      await this.aprobacionCDService.solicitarMultiple(datoAprobar)
    return aprobacion
  }

  async procesarNotificacion(
    idTramiteCertificacion: string,
    item: any,
    tramiteAprobacion: any,
    estado: string,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    this.logger.info(['---------------Procesar Notificacion--------------'], {
      idTramiteCertificacion,
    })
    // Crear tramite aprobaciones registro
    const op = async (transaccion: EntityManager) => {
      const data: any = {
        codigoOperacion: item.codigoOperacion,
        transaccionId: item.transactionId,
        observacion: item.mensaje,
        estado,
      }

      await this.tramiteAprobacionService.actualizar(
        tramiteAprobacion.id,
        data,
        session.usuarioAuditoria,
        transaccion
      )

      if (estado === TramiteAprobacionEstado.APROBADO) {
        await this.tramiteArchivoService.actualizar(
          tramiteAprobacion.idTramiteArchivo,
          { aprobado: estado === TramiteAprobacionEstado.APROBADO },
          session.usuarioAuditoria,
          transaccion
        )
      }

      return true
    }

    // Por si la notificación es de test se ejecuta la transaccion ya existente
    if (transaccion) return await op(transaccion)
    else return await this.tramiteCertificacionService.runTransaction(op)
  }

  async validarFirmaDocumento(
    file: Express.Multer.File,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    this.logger.info(['---------------Validar Firma--------------'])

    const usuarioFirma = await this.usuarioService.obtenerPorId(
      usuarioAuditoria,
      transaccion
    )

    const firmasValidas = await this.firmadorService.validarFirmaPdf({
      base64: file.buffer.toString('base64'),
    })

    if (firmasValidas.length === 0) {
      throw new BadRequestException(
        'El documento no está firmado correctamente'
      )
    }

    const usuarioEncontrado = firmasValidas.find(
      (firma) => firma.certificado.ci === usuarioFirma.persona.nroDocumento
    )

    if (!usuarioEncontrado) {
      throw new BadRequestException(
        'La firma digital no coincide con el usuario que procesa la solicitud de registro'
      )
    }
  }

  async firmaFormulario(
    idTramiteCertificacion: string,
    file: Express.Multer.File,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    await this.validarFirmaDocumento(
      file,
      session.usuarioAuditoria,
      transaccion
    )

    this.logger.info(['---------------Firmar Formulario--------------'])

    const infoTramiteCertificacion =
      await this.tramiteCertificacionService.obtenerInfoInicial(
        idTramiteCertificacion,
        transaccion
      )

    //validacion
    const { tramitePaso } =
      await this.tramitePasoService.validacionAccesoAInformacion(
        infoTramiteCertificacion.idTramitePasoActual,
        session,
        false,
        transaccion
      )
    const idTramiteArchivo = TextService.generateUuid()
    const archivo = await this.tramiteArchivoService.guardarDocumentoFirmado(
      file.buffer.toString('base64'),
      infoTramiteCertificacion.tramite.entidad.cierresDescendientes[0]?.idRaiz,
      idTramiteCertificacion,
      idTramiteArchivo
    )

    const tramiteArchivoCreado = await this.tramiteArchivoService.crear(
      {
        id: idTramiteArchivo,
        idEntidad:
          infoTramiteCertificacion.tramite.entidad.cierresDescendientes[0]
            .idRaiz,
        idTramiteCertificacion: idTramiteCertificacion,
        idTramitePaso: tramitePaso.id,
        tipo: TipoTramiteArchivoEnum.FORMULARIO_PDF,
        hash: archivo.hash, // de vault
        nombre: file.originalname,
        firmado: true,
      },
      session.usuarioAuditoria,
      transaccion
    )

    return tramiteArchivoCreado
  }

  private async guardarDatosInicialesFormulario(
    idTramiteCertificacion: string,
    nodo: Nodo,
    idUsuarioOperador?: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const tramitePaso = tramiteCertificacion.tramitePasoActual

    const idsSesion = {
      idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante,
      idUsuarioOperador,
    }

    const { formularioDetalle, integridadFormDetalle } =
      (await this.mapperService.obtenerDatosEntrada(
        idTramiteCertificacion,
        nodo,
        idsSesion,
        transaccion
      )) as FormularioEntradaType

    const existeFormDetalle = Object.keys(formularioDetalle).length > 0

    if (!existeFormDetalle) return

    ///Buscamos si el paso ya tiene un detalle almacenado
    const archivoPaso =
      await this.tramiteArchivoService.obtenerArchivosDetalleDeUnTramitePaso(
        tramitePaso.id,
        transaccion
      )

    if (archivoPaso) {
      //si ya tiene un archivo antes de reclamar entonces buscamos con los datos mapeados y los datos alamcenados
      const formularioDetallePasoProcesado =
        await this.tramiteArchivoService.obtenerFormDetallePorIdTramitePaso(
          tramitePaso.id,
          transaccion
        )
      //Macheamos la información con los nuevos datos
      const newFormDetalle = fucionarDosDetallesFormulario(
        formularioDetallePasoProcesado,
        formularioDetalle
      )
      const existeFormDetalle = Object.keys(newFormDetalle).length > 0
      if (!existeFormDetalle) return
      await this.tramiteArchivoService.guardarFormDetalle(
        {
          idTramiteCertificacion,
          idTramitePaso: tramitePaso.id,
          idEntidad: tramiteCertificacion!.tramite.idEntidad,
          formDetalle: newFormDetalle,
        },
        USUARIO_SISTEMA,
        transaccion
      )
      return
    }

    await this.tramiteArchivoService.guardarFormDetalle(
      {
        idTramiteCertificacion,
        idTramitePaso: tramitePaso.id,
        idEntidad: tramiteCertificacion!.tramite.idEntidad,
        formDetalle: formularioDetalle,
        integridadFormDetalle,
      },
      USUARIO_SISTEMA,
      transaccion
    )
  }

  async ejecutarAccionDinamica(
    idPeticion: string,
    idTramiteCertificacion: string,
    request: PeticionAccionDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const pasoActual = tramiteCertificacion.tramitePasoActual
    const esFomulario = pasoActual.nodo.tipo === NodoTipo.FORM

    if (!esFomulario) {
      throw new BadRequestException(
        'El trámite no se encuentra en un formulario.'
      )
    }

    const peticion = await this.peticionService.obtenerPorId(
      idPeticion,
      transaccion
    )

    const esCifrado = peticion.tipo === TipoPeticionEnum.CIFRADO

    if (esCifrado) {
      const incluirDatosSolicitante =
        peticion.configuracion.iop?.consultaDatosSolicitante

      const ref = await this.tramiteCertificacionService.obtenerRefTramite(
        tramiteCertificacion,
        incluirDatosSolicitante,
        usuarioAuditoria,
        transaccion
      )

      return this.formPeticionService.ejecutarAccionCifrado(
        peticion,
        {
          ...request,
          ref,
        },
        usuarioAuditoria,
        transaccion
      )
    } else {
      return this.formPeticionService.ejecutarAccionNormal(
        peticion,
        request,
        usuarioAuditoria,
        transaccion
      )
    }
  }

  async obtenerOpcionesDinamicas(
    idPeticion: string,
    idTramiteCertificacion: string,
    request: PeticionOpcionesDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const peticion = await this.peticionService.obtenerPorId(
      idPeticion,
      transaccion
    )

    const esCifrado = peticion.tipo === TipoPeticionEnum.CIFRADO

    if (esCifrado) {
      const incluirDatosSolicitante =
        peticion.configuracion.iop?.consultaDatosSolicitante

      const ref = await this.tramiteCertificacionService.obtenerRefTramite(
        tramiteCertificacion,
        incluirDatosSolicitante,
        usuarioAuditoria,
        transaccion
      )

      return this.formPeticionService.obtenerOpcionesCifrado(peticion, {
        ...request,
        ref,
      })
    } else {
      return this.formPeticionService.obtenerOpcionesNormal(peticion, request)
    }
  }
}
