import { CrearTramitePasoOperadorDto } from '@/application/tramite/dto/tramite-paso-operador.dto'
import { QRService } from '@/core/external-services/qr-documentos-digitales/qr.service'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { UsuarioRolService } from '@/core/authorization/service/usuario-rol.service'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePasoOperadorService } from '../../tramite-paso-operador.service'
import { SOCKET_EVENTS, StatusBandejaTramitePaso } from '@/common/constants'
import { interpretarEstadoCustom } from '@/common/utils/interprete-estados'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import { socktService } from '@/core/events/service/socket.service'
import { GrupoService } from '@/core/usuario/service/grupo.service'
import { TramitePasoService } from '../../tramite-paso.service'
import { RolEnum } from '@/core/authorization/rol.enum'
import { SesionDto } from '@/common/dto/sesion.dto'
import { BaseService } from '@/common/base'
import { EntityManager } from 'typeorm'
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'

@Injectable()
export class TramiteCertificadoService extends BaseService {
  constructor(
    private readonly tramiteCertificacionService: TramiteCertificacionService,
    private readonly tramitePasoService: TramitePasoService,
    private readonly grupoService: GrupoService,
    private readonly usuarioRolService: UsuarioRolService,
    private readonly tramitePasoOperadorService: TramitePasoOperadorService,
    private readonly socketService: socktService,
    private readonly tramiteArchivoService: TramiteArchivoService,
    private readonly usuarioService: UsuarioService,
    private readonly firmadorService: FirmadorService,
    private readonly qrService: QRService,
    private readonly asignacionAgenciaService: AsignacionAgenciaService
  ) {
    super()
  }

  async validarFirmaCertificado(
    file: Express.Multer.File,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    this.logger.info(['---------------Validación de Firmas--------------'])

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

  async firmarCertificado(
    idTramiteCertificacion: string,
    file: Express.Multer.File,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    this.logger.info([`---------------Firmar certificado--------------`])

    // NOTE: Validar por ambiente
    await this.validarFirmaCertificado(
      file,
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

    // Obtener el archivo tipo CERTIFICADO
    const archivoCertificado =
      await this.tramiteArchivoService.obtenerArchivosCertificadoPorIdPaso(
        tramitePaso.id,
        transaccion
      )

    const archivo = await this.tramiteArchivoService.guardarDocumentoFirmado(
      file.buffer.toString('base64'),
      infoTramiteCertificacion.tramite.entidad.cierresDescendientes[0]?.idRaiz,
      idTramiteCertificacion,
      archivoCertificado.id
    )

    // Confirmar el QR
    const qr = archivoCertificado?.metadata?.codigoTransaccion

    if (qr) {
      const confirmado = await this.qrService.confirmacionQR({
        codigoTransaccion: qr,
      })
      if (!confirmado.finalizado)
        throw new PreconditionFailedException(
          'Error al confirmar QR de certificado'
        )
    }

    const tramiteArchivoActualizado =
      await this.tramiteArchivoService.actualizar(
        archivoCertificado.id,
        { hash: archivo.hash, firmado: true },
        session.usuarioAuditoria,
        transaccion
      )

    return tramiteArchivoActualizado
  }

  async reclamarCertificado(
    idTramiteCertificacion: string,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    this.logger.info([`---------------Reclamar certificado--------------`])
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
      throw new NotFoundException('Tu grupo no tiene permisos.')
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

    await this.usuarioRolService.obtenerPorIdUsuarioYRol(
      session.usuarioAuditoria,
      session.nombreRol as RolEnum,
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
}
