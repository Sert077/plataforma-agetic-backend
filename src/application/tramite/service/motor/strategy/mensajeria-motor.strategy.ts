import {
  ESTADO_EDITABLE_INICIAL,
  siteName,
  StatusBandejaTramitePaso,
  USUARIO_SISTEMA,
} from '@/common/constants'
import { Nodo } from '@/application/flujo/entity/nodo.entity'
import { EntityManager } from 'typeorm'
import { IOPService } from '@/core/external-services/iop/iop.service'
import { Injectable, NotFoundException } from '@nestjs/common'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { EstadoMensajeria } from '@/application/tramite/constants'
import { TramitePasoService } from '../../tramite-paso.service'
import { NodoMotor } from '../interface/motor.interface'
import { BaseService } from '@/common/base'
import { MapperService } from '../../mapper/mapper.service'
import { MensajeriaEntradaType } from '../../mapper/types/entradaNodos'
import { insertarValoresATemplate } from '@/common/utils/template'
import { TemplateEmailService } from '@/common/templates/templates-email.service'
import { MensajeriaService } from '@/core/external-services/mensajeria/mensajeria.service'
import { MensajeriaSendDto } from '@/core/external-services/mensajeria/dto/mensajeria-send.dto'
import { IOPDto } from '@/core/external-services/iop/iop.dto'
import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { EntidadService } from '@/application/entidad/service/entidad.service'
import { logoAgetic } from '@/templates/imageBase64'
import { ACCION_EXTRA } from '../tramite-motor.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import dayjs from 'dayjs'

@Injectable()
export class MensajeriaPasoStrategy extends BaseService implements NodoMotor {
  constructor(
    private tramitePasoService: TramitePasoService,
    private iopService: IOPService,
    private mapperService: MapperService,
    private mensajeriaService: MensajeriaService,
    private entidadService: EntidadService
  ) {
    super()
  }

  async obtenerIdNodoSiguiente(conexiones: Conexion[]) {
    return await Promise.resolve(conexiones[0].destino)
  }

  async ejecutarNodo(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion?: EntityManager
  ) {
    this.logger.info([
      '------------ Se Ejecutara Nodo Mensajeria Strategy ----------',
    ])
    const iop: IOPDto = {
      endpoint: '',
      entrada: {},
      servicio: 'CHASKI',
      idTramitePaso,
      respuesta: {},
    }
    let check = false

    try {
      const { mensaje: configMensaje } = nodo.configuracion || {}

      if (!configMensaje) {
        throw new NotFoundException(
          'No existe destinatario en la configuración del nodo'
        )
      }
      const datosEntrada = (await this.mapperService.obtenerDatosEntrada(
        tramiteCertificacion.id,
        nodo,
        { idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante },
        transaccion
      )) as MensajeriaEntradaType

      const { correoDestinatario: destinatario, contextoCuerpo } = datosEntrada

      const cuerpoHtml = insertarValoresATemplate(
        configMensaje.contenido,
        contextoCuerpo
      )

      //obtener imagen base 64 de la entidad
      let logoBase64 = ''
      const imagenLogo = await this.entidadService.obtenerImagenes(
        tramiteCertificacion.tramite.entidad.id,
        transaccion
      )
      logoBase64 = imagenLogo.logo.base64
      if (!logoBase64) {
        logoBase64 = ''
      }

      const template = TemplateEmailService.armarPlantillaMensajePTC(
        cuerpoHtml,
        tramiteCertificacion.tramite.nombre,
        siteName,
        logoBase64,
        logoAgetic
      )

      const dataMensaje: MensajeriaSendDto = {
        para: [destinatario],
        asunto:
          configMensaje.asunto || `PTC-${tramiteCertificacion.tramite.nombre}`,
        contenido: template,
      }

      iop.entrada = {
        para: [destinatario],
        asunto:
          configMensaje.asunto || `PTC-${tramiteCertificacion.tramite.nombre}`,
        contenido: cuerpoHtml,
      }
      iop.endpoint = this.mensajeriaService.getUrlMensajeria()
      const response = await this.mensajeriaService.sendEmailPTC1(dataMensaje)

      //seteamos la respuesta del mensaje a iop.respuesta
      iop.respuesta = response
      check = true
    } catch (error) {
      this.logger.error('mensajeria', 'Falló al enviar el E-MAIL', error)
      //seteamos el error a iop.respuesta
      iop.respuesta = {
        mensaje: error.message,
        nombre: error.name,
        stack: error.stack ?? undefined,
      }
      check = false
    } finally {
      //actualizamos los datos del paso en base a iop.repuesta
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          estadoBandeja: check
            ? StatusBandejaTramitePaso.CONCLUIDO
            : StatusBandejaTramitePaso.ERROR,
          estadoEditable: check
            ? EstadoMensajeria.MENSAJE_ENVIADO
            : EstadoMensajeria.ENVIO_FALLIDO,
        },
        USUARIO_SISTEMA,
        transaccion
      )
      //creamos registro de iop
      await this.iopService.crear(iop, USUARIO_SISTEMA, transaccion)
    }
    return check
  }

  async crearTramitePaso(
    idNodo: string,
    idTramiteCertificacion: string,
    transaccion?: EntityManager,
    esReintento?: boolean,
    idPasoPisado?: string
  ) {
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

  /**
   * Se definio la estrategia de forzado para mensajería que solo se puede ingresar por fuera el correo y ejecuta el servicio de mensajeria.
   * con correo proporcionado.
   * Nota: nodos permitidos para forzar son IOP, TAREA, MENSAJERIA.
   *
   * @param idTramitePaso - id tramite al cual se registraran los detalles.
   * @param nodo - nodo relacionado con el paso.
   * @param tramiteCertificacion - información del tramite Certificación.
   * @param body - Detalle que se almacenara en las tablas dependiendo al tipo de nodo.
   * @param body - session del usuario que esta forzando.
   * @param transaccion - transacción de tipo EntiyManager.
   *
   * @returns Una promesa con valor booleano que indica que se ejecuto todo bien.
   */
  async forzarEjecucion(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    body: any,
    sesion: SesionDto,
    transaccion?: EntityManager
  ): Promise<boolean> {
    this.logger.info([
      'forzando nodo mensajeria con los siguientes datos:',
      `IdTramitePaso: ${idTramitePaso}`,
      `nodo: ${nodo}`,
      `idTramiteCertificacion: ${tramiteCertificacion.id}`,
      `Body: ${body}`,
    ])

    const iop: IOPDto = {
      endpoint: '',
      entrada: {},
      servicio: 'CHASKI',
      idTramitePaso,
      respuesta: {},
    }
    let check = false

    try {
      const { mensaje: configMensaje } = nodo.configuracion || {}
      const destinoForzado = body.correo
      if (!destinoForzado) {
        throw new NotFoundException('No existe el correo')
      }
      if (!configMensaje) {
        throw new NotFoundException(
          'No existe destinatario en la configuración del nodo'
        )
      }
      const datosEntrada = (await this.mapperService.obtenerDatosEntrada(
        tramiteCertificacion.id,
        nodo,
        { idUsuarioSolicitante: tramiteCertificacion.idUsuarioSolicitante },
        transaccion
      )) as MensajeriaEntradaType

      const { contextoCuerpo } = datosEntrada

      const cuerpoHtml = insertarValoresATemplate(
        configMensaje.contenido,
        contextoCuerpo
      )

      //obtener imagen base 64 de la entidad
      let logoBase64 = ''
      const imagenLogo = await this.entidadService.obtenerImagenes(
        tramiteCertificacion.tramite.entidad.id,
        transaccion
      )
      logoBase64 = imagenLogo.logo.base64
      if (!logoBase64) {
        logoBase64 = ''
      }

      const template = TemplateEmailService.armarPlantillaMensajePTC(
        cuerpoHtml,
        tramiteCertificacion.tramite.nombre,
        siteName,
        logoBase64,
        logoAgetic
      )

      // Preparar el mensaje
      const dataMensaje: MensajeriaSendDto = {
        para: [destinoForzado],
        asunto:
          configMensaje.asunto || `PTC-${tramiteCertificacion.tramite.nombre}`,
        contenido: template,
      }

      // seteamos datos de iop
      iop.entrada = {
        para: [destinoForzado],
        asunto:
          configMensaje.asunto || `PTC-${tramiteCertificacion.tramite.nombre}`,
        contenido: cuerpoHtml,
      }
      iop.endpoint = this.mensajeriaService.getUrlMensajeria()
      // Enviar el mensaje
      const response = await this.mensajeriaService.sendEmailPTC1(dataMensaje)

      //seteamos la respuesta del mensaje a iop.respuesta
      iop.respuesta = response
      check = true
      await this.tramitePasoService.actualizar(
        idTramitePaso,
        {
          accion: ACCION_EXTRA.FORZAR,
          estadoBandeja: check
            ? StatusBandejaTramitePaso.CONCLUIDO
            : StatusBandejaTramitePaso.ERROR,
          estadoEditable: check
            ? EstadoMensajeria.MENSAJE_ENVIADO
            : EstadoMensajeria.ENVIO_FALLIDO,
        },
        sesion.usuarioAuditoria,
        transaccion
      )
      //creamos registro de iop
      await this.iopService.crear(iop, USUARIO_SISTEMA, transaccion)
    } catch (error) {
      this.logger.error('mensajería', 'Falló al enviar el E-MAIL', error)
      throw new NotFoundException(
        `Error al Forzar Ejecución nodo Mensajería: ${error.message}`
      )
    }
    //retornamos el check para validar si continua o no
    return check
  }

  async ejecutarNodoTest(
    idTramitePaso: string,
    nodo: Nodo,
    tramiteCertificacion: TramiteCertificacion,
    transaccion: EntityManager
  ): Promise<boolean> {
    this.logger.info(
      '-----------------------------------------------TEST NODO MENSAJERÍA---------------------------'
    )
    return await this.ejecutarNodo(
      idTramitePaso,
      nodo,
      tramiteCertificacion,
      transaccion
    )
  }
}
