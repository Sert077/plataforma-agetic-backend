import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { EntityManager } from 'typeorm'
import { NodoMotor } from '../interface/motor.interface'
import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { BaseService } from '@/common/base'
import { MapperService } from '../../mapper/mapper.service'
import { FormularioService } from '@/application/entidad/service/formulario.service'
import { QRService } from '@/core/external-services/qr-documentos-digitales/qr.service'
import {
  ESTADO_EDITABLE_INICIAL,
  SOCKET_EVENTS,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { CredencialService } from '@/application/entidad/service/credencial.service'
import { FirmadorService } from '@/core/external-services/firmador/firmador.service'
import { ConfigService } from '@nestjs/config'
import { TramiteArchivoService } from '../../tramite-archivo.service'
import {
  EstadoCertificado,
  TipoTramiteArchivoEnum,
  TramiteCertificacionTipo,
} from '@/application/tramite/constants'
import { TramitePasoService } from '../../tramite-paso.service'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { UtilService } from '@/common/lib/util.service'
import dayjs from 'dayjs'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { MarcaAguaImagenDto } from '@/core/external-services/reporteador/dto/reporteador.dto'
import { MetadataGeneradorPdf } from '@/application/entidad/interface/certificado-estructura.inteface'
import { FileMinIOService } from '@/core/external-services/minio-client/servicio/minio-file.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { Messages } from '@/common/constants/response-messages'
import { TextService } from '@/common/lib/text.service'
import {
  CuerpoQRDto,
  ExitoQR,
} from '@/core/external-services/qr-documentos-digitales/qr.dto'
import { RolEnum } from '@/core/authorization/rol.enum'
import { TipoFirma } from '@/application/flujo/constant'
import { ArchivoService } from '@/application/entidad/service/archivo.service'
import { AsignacionAgenciaService } from '../../asignacion-agencia.service'
import { socktService } from '@/core/events/service/socket.service'
import { qrBase64 } from '@/templates/img/qrBase64'
import { AesEncryptService } from '@/common/lib/encrypt.service'

@Injectable()
export class CertificacionPasoStrategy
  extends BaseService
  implements NodoMotor
{
  constructor(
    private mapperService: MapperService,
    private formularioService: FormularioService,
    private qrService: QRService,
    private credencialService: CredencialService,
    private firmadorService: FirmadorService,
    private configService: ConfigService,
    private tramiteArchivoService: TramiteArchivoService,
    private archivoService: ArchivoService,
    private tramitePasoService: TramitePasoService,
    private iopService: IOPService,
    private readonly minioFileService: FileMinIOService,
    private socketService: socktService,
    private asignacionAgenciaService: AsignacionAgenciaService
  ) {
    super()
  }
  async crearTramitePaso(
    idNodo: string,
    idTramiteCertificacion: string,
    transaccion?: EntityManager,
    esReintento?: boolean,
    idPasoPisado?: string
  ): Promise<TramitePaso> {
    return await this.tramitePasoService.crear(
      {
        idNodo: idNodo,
        estadoBandeja: StatusBandejaTramitePaso.EN_CURSO,
        idTramiteCertificacion: idTramiteCertificacion,
        estadoEditable: ESTADO_EDITABLE_INICIAL,
        esReintento,
        idPasoPisado,
        fechaInicioAtencion: dayjs().toDate(),
      },
      USUARIO_SISTEMA,
      transaccion
    )
  }

  async ejecutarNodo(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion?: EntityManager
  ) {
    let check = true
    let qr
    let esFirmaPorCertificado
    try {
      this.logger.info([
        '------------ Se Ejecutara Nodo Certificado Strategy ----------',
      ])
      const certificado = await this.formularioService.obtenerPorId(
        tramiteCertificacion.tramite.idEntidad,
        nodo.idRecurso!,
        transaccion
      )
      const citeTramite = await this.tramitePasoService.generarCitePaso(
        tramiteCertificacion.tramite.idEntidad,
        certificado,
        nodo.id,
        transaccion
      )
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        { cite: citeTramite },
        USUARIO_SISTEMA,
        transaccion
      )
      const mapperEntrada: any = await this.mapperService.obtenerDatosEntrada(
        tramiteCertificacion.id,
        nodo,
        { idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante },
        transaccion
      )

      // Generar QR , el certificado siempre tiene un qr
      qr = await this.generarQR(
        tramiteCertificacion,
        certificado,
        mapperEntrada.infoAdicionalQr,
        citeTramite,
        nodo
      )

      // Obtencion de la marca de agua para el certificado
      const marcaAguaCertificado = await this.marcaAgua(
        nodo.configuracion.selloAgua,
        tramiteCertificacion.tramite.idEntidad,
        transaccion
      )

      const metadata: MetadataGeneradorPdf = {
        idEntidad: tramiteCertificacion.tramite.idEntidad,
        qrImage: qr.imagen,
        marcaAgua: marcaAguaCertificado,
        vistaPrevia: false,
        esTest: tramiteCertificacion.tipo === TramiteCertificacionTipo.TEST,
      }

      // Generar certificado pdf
      const certificadoPdf = await this.formularioService.obtenerCertificadoPdf(
        nodo.idRecurso!,
        mapperEntrada.certificadoDetalle,
        metadata,
        citeTramite,
        transaccion
      )

      let tramitePasoActualizacion: any = {
        estadoBandeja: StatusBandejaTramitePaso.PARA,
        estadoEditable: EstadoCertificado.CERTIFICADO_GENERADO,
        idGrupo: nodo.configuracion.firma?.grupo,
      }

      // Se firma el documento si se configuro como firma por certificado
      let certificadoFirmado = certificadoPdf // Certificado sin firmar

      esFirmaPorCertificado =
        nodo.configuracion.firma?.tipoFirma === TipoFirma.CERTIFICADO
      if (esFirmaPorCertificado) {
        const firmado = await this.firmarPdfPorSoftware(
          tramiteCertificacion,
          nodo,
          certificadoPdf,
          transaccion
        )
        tramitePasoActualizacion = firmado.tramitePasoActualizacion
        certificadoFirmado = firmado.certificadoFirmado
      }

      //  Crear y guardar certificado pdf
      await this.guardarDetalleOPdf(
        tramiteCertificacion,
        idTramitePaso,
        certificadoFirmado.base64,
        `${certificado.nombre}.pdf`,
        TipoTramiteArchivoEnum.CERTIFICADO,
        USUARIO_SISTEMA,
        transaccion,
        { codigoTransaccion: qr.codigoTransacccion },
        esFirmaPorCertificado
      )

      if (esFirmaPorCertificado && qr.codigoTransacccion) {
        // Confirmar codigo QR del certificado despues de firmar
        const confirmado = await this.qrService.confirmacionQR({
          codigoTransaccion: qr.codigoTransacccion,
        })
        if (!confirmado.finalizado)
          throw new PreconditionFailedException(
            'Error al confirmar QR de certificado'
          )
      }

      // Añadimos los metadatos de fecha de emisión y vigencia
      tramitePasoActualizacion.metadata = { vigencia: qr?.metadatos }
      // Actualizar el estado del paso
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        tramitePasoActualizacion,
        USUARIO_SISTEMA,
        transaccion
      )

      //Nofiticación
      if (!esFirmaPorCertificado) {
        const agenciasAtencion =
          await this.asignacionAgenciaService.obtenerAsignaciones(
            tramiteCertificacion.id,
            transaccion
          )

        if (agenciasAtencion.length > 0) {
          agenciasAtencion.forEach((agencia) => {
            this.socketService.emitir(SOCKET_EVENTS.TRAMITE.LIBERADO, {
              iuc: agencia.idEntidad,
            })
          })
        } else {
          this.socketService.emitir(SOCKET_EVENTS.TRAMITE.LIBERADO, {
            iuc: tramiteCertificacion.tramite.idEntidad,
          })
        }
      }
    } catch (error) {
      this.logger.error('Falló al ejecutar el nodo certificado', error)
      await this.iopService.crear(
        {
          endpoint: 'Certificado',
          entrada: {
            idTramitePaso: idTramitePaso,
            nodo: nodo,
            idTramiteCertificacion: tramiteCertificacion.id,
          },
          respuesta: {
            mensaje: error.message,
            nombre: error.name,
            stack: error.stack ?? undefined,
          },
          idTramitePaso: idTramitePaso,
          servicio: 'Certificado-motor-stratgy',
        },
        USUARIO_SISTEMA,
        transaccion
      )
      check = false
      //Actualizar el estado del paso
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          estadoBandeja: StatusBandejaTramitePaso.ERROR,
          estadoEditable: EstadoCertificado.CERTIFICACION_FALLIDA,
        },
        USUARIO_SISTEMA,
        transaccion
      )
    }
    return esFirmaPorCertificado && check
  }

  async obtenerIdNodoSiguiente(conexiones: Conexion[]): Promise<string> {
    return await Promise.resolve(conexiones[0].destino)
  }

  private obtenerDiasVigencia(vigencia: {
    anos: string
    dias: string
    meses: string
  }) {
    let dias = 0
    dias = dias + Number(vigencia.dias) * 1
    dias = dias + Number(vigencia.meses) * 30
    dias = dias + Number(vigencia.anos) * 365
    return dias
  }

  async generarQR(
    tramiteCertificacion: TramiteCertificacion,
    certificado: any,
    infoAdicionalQr: Record<string, string>,
    citeTramite: string,
    nodo: Nodo
  ) {
    this.logger.info(['---------------Generar QR--------------'])
    const usuario = tramiteCertificacion.usuario
    const diasVigencia = this.obtenerDiasVigencia(certificado.vigencia)
    const fechaActual = dayjs()

    const cuerpoQR: CuerpoQRDto = {
      accessToken: await this.qrService.renovarAccessToken(),
      mostrarEnlace: nodo.configuracion.qr?.enlace,
      codigoTransaccion: TextService.generateUuid(),
      documentoDigital: {
        codigoDocumento: citeTramite,
        nombreDocumento: tramiteCertificacion.tramite.nombre,
        validez: {
          fechaEmision: UtilService.formatearFechaFormat(
            fechaActual,
            'DD/MM/YYYY'
          ),
          fechaExpiracion: diasVigencia
            ? UtilService.formatearFechaFormat(
                fechaActual.add(diasVigencia, 'day'),
                'DD/MM/YYYY'
              )
            : undefined,
        },
        titulares: [
          {
            nombreCompleto: `${usuario.persona.nombres} ${usuario.persona.primerApellido ?? ''} ${usuario.persona.segundoApellido ?? ''}`,
            tipoDocumento: usuario.persona.tipoDocumento,
            numeroDocumento: usuario.persona.nroDocumento,
            rol: RolEnum.SOLICITANTE,
          },
        ],
        metadatos: Object.entries(infoAdicionalQr).map(
          ([key, value]: [key: string, value: string]) => ({
            clave: key,
            valor: value,
          })
        ),
      },
    }

    const qr: ExitoQR = await this.qrService.generarQR(cuerpoQR)

    if (!qr?.qrImagen)
      throw new PreconditionFailedException('No se pudo generar el QR')

    return {
      imagen: qr.qrImagen,
      codigoTransacccion: cuerpoQR.codigoTransaccion,
      metadatos: {
        fechaEmision: dayjs().format('YYYY-MM-DD'),
        fechaExpiracion: diasVigencia
          ? dayjs().add(diasVigencia, 'day').format('YYYY-MM-DD')
          : undefined,
      },
    }
  }

  async forzarEjecucion(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    session: SesionDto,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    transaccion: EntityManager
  ): Promise<boolean> {
    await this.logger.info([
      'forzando nodo Certificacion con los siguientes datos:',
      `IdTramitePaso: ${idTramitePaso}`,
      `nodo: ${nodo}`,
      `idTramiteCertificacion: ${tramiteCertificacion.id}`,
      `body: ${body}`,
      `session: ${session}`,
    ])
    throw new NotFoundException(Messages.PASO_NO_HABILITADO)
  }

  async ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion?: EntityManager
  ) {
    this.logger.info('-----------------TEST NODO CERTIFICADO-----------------')
    let check = true
    try {
      const certificado = await this.formularioService.obtenerPorId(
        tramiteCertificacion.tramite.idEntidad,
        nodo.idRecurso!,
        transaccion
      )

      const citeTramite = `CITE/TEST/${dayjs().year()}`

      await this.tramitePasoService.actualizar(
        idTramitePaso,
        { cite: citeTramite },
        USUARIO_SISTEMA,
        transaccion
      )

      const mapperEntrada: any = await this.mapperService.obtenerDatosEntrada(
        tramiteCertificacion.id,
        nodo,
        { idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante },
        transaccion
      )

      const qr = { imagen: qrBase64, codigoTransacccion: '' }

      // Obtencion de la marca de agua para el certificado
      const marcaAguaCertificado = await this.marcaAgua(
        nodo.configuracion.selloAgua,
        tramiteCertificacion.tramite.idEntidad,
        transaccion
      )

      const metadata: MetadataGeneradorPdf = {
        idEntidad: tramiteCertificacion.tramite.idEntidad,
        qrImage: qr.imagen,
        marcaAgua: marcaAguaCertificado,
        vistaPrevia: false,
        esTest: true,
      }

      // Generar certificado pdf
      const certificadoPdf = await this.formularioService.obtenerCertificadoPdf(
        nodo.idRecurso!,
        mapperEntrada.certificadoDetalle,
        metadata,
        citeTramite,
        transaccion
      )

      const tramitePasoActualizacion = {
        estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
        estadoEditable: EstadoCertificado.CERTIFICACION_EXITOSA,
        idGrupo: nodo.configuracion.firma?.grupo,
      }

      //  Crear y guardar certificado pdf
      await this.guardarDetalleOPdf(
        tramiteCertificacion,
        idTramitePaso,
        certificadoPdf.base64,
        `${certificado.nombre}.pdf`,
        TipoTramiteArchivoEnum.CERTIFICADO,
        USUARIO_SISTEMA,
        transaccion,
        { codigoTransaccion: qr.codigoTransacccion },
        false
      )

      // Actualizar el estado del paso
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        tramitePasoActualizacion,
        USUARIO_SISTEMA,
        transaccion
      )
    } catch (error) {
      this.logger.error('Falló al ejecutar el nodo test certificado', error)
      await this.iopService.crear(
        {
          endpoint: 'Certificado',
          entrada: {
            idTramitePaso: idTramitePaso,
            nodo: nodo,
            idTramiteCertificacion: tramiteCertificacion.id,
          },
          respuesta: {
            mensaje: error.message,
            nombre: error.name,
            stack: error.stack ?? undefined,
          },
          idTramitePaso: idTramitePaso,
          servicio: 'Certificado-motor-stratgy',
        },
        USUARIO_SISTEMA,
        transaccion
      )
      check = false
      //Actualizar el estado del paso
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          estadoBandeja: StatusBandejaTramitePaso.ERROR,
          estadoEditable: EstadoCertificado.CERTIFICACION_FALLIDA,
        },
        USUARIO_SISTEMA,
        transaccion
      )
    }
    return check
  }

  private async marcaAgua(
    selloAgua: boolean,
    idEntidad: string,
    transaccion?: EntityManager
  ) {
    let marcaAgua: MarcaAguaImagenDto | undefined
    try {
      const archivo = await this.archivoService.obtenerMarcaAguaPorEntidad(
        idEntidad,
        transaccion
      )

      const { base64: marcaAguaBase64 } = await this.archivoService.obtener(
        archivo.id,
        archivo.idEntidad,
        transaccion
      )

      marcaAgua = selloAgua
        ? ({
            width: 400,
            height: 400,
            base64Image: marcaAguaBase64,
            opacity: 0.1,
          } as MarcaAguaImagenDto)
        : undefined
    } catch {
      this.logger.warn(
        '--- No se pudo generar la marca de agua, es posible que esta entidad no tenga una ---'
      )
    }

    return marcaAgua
  }

  private async firmarPdfPorSoftware(
    tramiteCertificacion: TramiteCertificacion,
    nodo: Nodo,
    certificadoPdf: any,
    transaccion?: EntityManager
  ) {
    const certificadoP12 =
      await this.credencialService.obtenerCredencialPorIdYEntidad(
        nodo.configuracion.firma.certificado,
        tramiteCertificacion.tramite.idEntidad,
        transaccion
      )
    const certificadoBase64 =
      await this.minioFileService.obtenerArchivoEncriptado(
        this.configService.get('BUCKET_FILES') || 'archivos',
        certificadoP12.credencial,
        tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz, //idRaiz
        certificadoP12.id,
        `${certificadoP12.idEntidad}/`
      )
    UtilService.validarCertificadoP12(
      Buffer.from(certificadoBase64, 'base64'),
      AesEncryptService.decrypt(certificadoP12.contrasena || '')
    )

    const certificadoFirmado = await this.firmadorService.firmarPdf({
      archivoBase64: certificadoPdf.base64,
      certificadoBase64: certificadoBase64,
      certificadoPassword: certificadoP12.contrasena || '',
    })

    const tramitePasoActualizacion = {
      estadoBandeja: StatusBandejaTramitePaso.CONCLUIDO,
      estadoEditable: EstadoCertificado.CERTIFICACION_EXITOSA,
    }

    return {
      certificadoFirmado,
      tramitePasoActualizacion,
    }
  }

  private async guardarDetalleOPdf(
    tramiteCertificacion: TramiteCertificacion,
    idTramitePaso: string,
    archivo: string,
    nombreArchivo: string,
    tipoArchivo: string,
    usuarioAuditoria: string,
    transaccion?: EntityManager,
    metadata?: any,
    firmado?: boolean
  ) {
    const entidadRaiz =
      tramiteCertificacion.tramite.entidad.cierresDescendientes[0].idRaiz

    const idArchivo = TextService.generateUuid()
    const hash = await this.minioFileService.guardarArchivoEncriptado(
      this.configService.get('BUCKET_WORKFLOW') || 'tramites',
      archivo,
      entidadRaiz,
      idArchivo,
      `${tramiteCertificacion.id}/`
    )

    await this.tramiteArchivoService.crear(
      {
        id: idArchivo,
        hash: hash.hash,
        idEntidad: entidadRaiz,
        idTramiteCertificacion: tramiteCertificacion.id,
        idTramitePaso: idTramitePaso,
        tipo: tipoArchivo,
        nombre: nombreArchivo,
        metadata: metadata ? metadata : undefined,
        firmado: firmado,
      },
      usuarioAuditoria,
      transaccion
    )
  }
}
