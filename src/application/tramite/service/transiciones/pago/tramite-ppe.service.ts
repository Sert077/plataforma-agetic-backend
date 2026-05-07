import { CredencialService } from '@/application/entidad/service/credencial.service'
import { NodoTipo } from '@/application/flujo/constant'
import { ConfiguracionPpeDto } from '@/application/flujo/dto/nodo-ppe.dto'
import { EstadoPago } from '@/application/tramite/constants'
import { BaseService } from '@/common/base'
import {
  EstadoPPE,
  TipoDocumentoPPE,
} from '@/core/external-services/ppe/constant'
import { NotificacionDto } from '@/core/external-services/ppe/dto/notificacion.dto'
import { HeadersPPE } from '@/core/external-services/ppe/dto/parametros.dto'
import { PagoDto } from '@/core/external-services/ppe/dto/realizar-pago.dto'
import { DatosOrdenExitosoDto } from '@/core/external-services/ppe/dto/respuesta-pago.dto'
import { PPEService } from '@/core/external-services/ppe/ppe.service'
import { UsuarioService } from '@/core/usuario/service/usuario.service'
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common'
import dayjs from 'dayjs'
import { EntityManager } from 'typeorm'
import { TramiteCertificacionService } from '../../tramite-certificacion.service'
import { TramitePagoService } from '../../tramite-pago.service'
import { TramiteProductoService } from '../../tramite-producto.service'
import { socktService } from '@/core/events/service/socket.service'
import { v4 as uuidv4 } from 'uuid'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { TramitePago } from '@/application/tramite/entity/tramite-pago.entity'
import { EMPTY_STRING, USUARIO_SISTEMA } from '@/common/constants'
import { TramitePasoService } from '../../tramite-paso.service'
import { SesionDto } from '@/common/dto/sesion.dto'
import { CrearTramitePagoDto } from '@/application/tramite/dto'

const estadosPago = new Map<EstadoPPE, EstadoPago>([
  [EstadoPPE.PROCESADO, EstadoPago.PAGADO],
  [EstadoPPE.FALLIDO, EstadoPago.PAGO_FALLIDO],
  [EstadoPPE.ANULADO, EstadoPago.PAGO_ANULADO],
  [EstadoPPE.EXPIRADO, EstadoPago.PAGO_EXPIRADO],
])

@Injectable()
export class TramitePpeService extends BaseService {
  constructor(
    private readonly tramiteCertificacionService: TramiteCertificacionService,
    private readonly tramitePasoService: TramitePasoService,
    private readonly tramitePagoService: TramitePagoService,
    private readonly ppeService: PPEService,
    private readonly usuarioService: UsuarioService,
    private readonly tramiteProductoService: TramiteProductoService,
    private readonly credencialService: CredencialService,
    private socketService: socktService
  ) {
    super()
  }

  async pagar(
    idTramiteCertificacion: string,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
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
    const configuracion = tramitePaso.nodo.configuracion as ConfiguracionPpeDto

    const headersPPE = await this.obtenerCabecerasPeticionPpe(
      tramiteCertificacion.tramite.idEntidad,
      configuracion.credencialPpe,
      configuracion.credencialPpte,
      transaccion
    )

    const { persona: solicitante, correoElectronico } =
      await this.usuarioService.obtenerPorId(
        tramiteCertificacion.idUsuarioSolicitante,
        transaccion
      )

    const tramiteProductos =
      await this.tramiteProductoService.listarPorIdTramitePaso(
        tramitePaso.id,
        transaccion
      )

    const precioTotal = tramiteProductos.reduce(
      (total, producto) => total + producto.precioUnitario * producto.cantidad,
      0
    )

    const codigoOrden = uuidv4()

    const detallePago: PagoDto = {
      descripcion: tramiteCertificacion.tramite.nombre,
      codigoOrden: codigoOrden,
      datosPago: {
        nombresCliente: `${solicitante.nombres}`,
        apellidosCliente: `${solicitante.primerApellido} ${solicitante.segundoApellido}`,
        tipoDocumentoCliente:
          TipoDocumentoPPE[solicitante.tipoDocumento] ?? TipoDocumentoPPE.OTRO,
        numeroDocumentoCliente: solicitante.nroDocumento,
        fechaNacimientoCliente: dayjs(solicitante.fechaNacimiento).format(
          'YYYY-MM-DD'
        ),
        montoTotal: precioTotal,
        moneda: 'BOB',
        tipoCambioMoneda: 1,
        cuentaBancaria: configuracion.cuentaBancaria,
        correo: correoElectronico || undefined,
      },
      productos: tramiteProductos.map((producto) => ({
        codigo: producto.codigo,
        descripcion: producto.descripcion,
        precioUnitario: Number(producto.precioUnitario),
        cantidad: producto.cantidad,
        unidadMedida: producto.unidadMedida,
        actividadEconomica: '620100',
      })),
    }

    const respuesta = await this.ppeService.realizarPago(
      detallePago,
      headersPPE
    )

    if (!respuesta.finalizado) {
      throw new ConflictException(respuesta.mensaje)
    }

    const datos = respuesta.datos as DatosOrdenExitosoDto

    const tramitePago: CrearTramitePagoDto = {
      id: codigoOrden,
      codigoTransaccion: datos.codigoTransaccion,
      url: datos.urlRedireccion,
      estadoPpe: EstadoPPE.CREADO,
      idTramitePaso: tramitePaso.id,
    }

    await this.tramitePagoService.crear(
      tramitePago,
      session.usuarioAuditoria,
      transaccion
    )

    return datos
  }

  async notificar(
    idTramiteCertificacion: string,
    notificacionPPE: NotificacionDto,
    session: SesionDto,
    transaccion?: EntityManager
  ) {
    const { codigoSeguimiento, estado: estadoPpe } = notificacionPPE

    const tramitePago =
      await this.tramitePagoService.obtenerPorCodigoSeguimiento(
        codigoSeguimiento,
        transaccion
      )

    await this.tramitePagoService.actualizar(
      tramitePago.id,
      { estadoPpe, notificacion: notificacionPPE },
      session.usuarioAuditoria,
      transaccion
    )

    await this.socketService.refreshTramiteCertificacion(idTramiteCertificacion)

    return { mensaje: `Notificación procesada ${idTramiteCertificacion}.` }
  }

  async continuarPagoExitoso(idTramiteCertificacion: string) {
    await this.socketService.refreshTramiteCertificacion(idTramiteCertificacion)
    return await Promise.resolve({
      mensage: 'Pago exitoso verificado.',
    })
  }

  async obtenerEstadoPago(idTramiteCertificacion: string) {
    const { tramitePasoActual } = await this.validarTipoTramitePasoActual(
      idTramiteCertificacion
    )

    const estadoPago = tramitePasoActual.estadoEditable
    let urlRedireccion: string = EMPTY_STRING

    if (estadoPago === EstadoPago.SOLICITUD_PAGO_GENERADA) {
      const tramitePago = await this.tramitePagoService.obtenerPorIdTramitePaso(
        tramitePasoActual.id
      )
      urlRedireccion = tramitePago.url
    }

    return {
      estado: estadoPago,
      urlRedireccion,
    }
  }

  async verificarEstadoPago(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion = await this.validarTipoTramitePasoActual(
      idTramiteCertificacion,
      transaccion
    )

    const tramitePasoActual = tramiteCertificacion.tramitePasoActual

    let estadoPago = tramiteCertificacion.tramitePasoActual
      .estadoEditable as EstadoPago

    let urlRedireccion: string = EMPTY_STRING

    if (estadoPago === EstadoPago.SOLICITUD_PAGO_GENERADA) {
      const tramitePago = await this.tramitePagoService.obtenerPorIdTramitePaso(
        tramitePasoActual.id,
        transaccion
      )

      const estadoActualizado = await this.actualizarEstadoPagoPorConsulta(
        tramiteCertificacion,
        tramitePago,
        transaccion
      )

      if (estadoActualizado) {
        estadoPago = estadoActualizado
      }

      urlRedireccion = tramitePago.url
    }

    return {
      estado: estadoPago,
      urlRedireccion,
    }
  }

  private async validarTipoTramitePasoActual(
    idTramiteCertificacion: string,
    transaccion?: EntityManager
  ) {
    const tramiteCertificacion =
      await this.tramiteCertificacionService.buscarPorId(
        idTramiteCertificacion,
        transaccion
      )

    const esNodoPago =
      tramiteCertificacion.tramitePasoActual.nodo.tipo === NodoTipo.PPE

    if (!esNodoPago) {
      throw new BadRequestException(
        'El trámite no se encuentra en una etapa de pago.'
      )
    }

    return tramiteCertificacion
  }

  private async obtenerCabecerasPeticionPpe(
    idEntidad: string,
    idCredenciaPpe: string,
    idCredencialPpte?: string,
    transaccion?: EntityManager
  ) {
    const credencialPpe = await this.credencialService.obtenerPorId(
      idEntidad,
      idCredenciaPpe,
      transaccion
    )

    const credencialPpte = idCredencialPpte
      ? await this.credencialService.obtenerPorId(
          idEntidad,
          idCredencialPpte,
          transaccion
        )
      : undefined

    const headers: HeadersPPE = {
      authorization: credencialPpe.credencial,
      xCptAuthorization: credencialPpte ? credencialPpte.credencial : undefined,
    }

    return headers
  }

  private async actualizarEstadoPagoPorConsulta(
    tramiteCertificacion: TramiteCertificacion,
    tramitePago: TramitePago,
    transaccion?: EntityManager
  ) {
    const tramitePaso = tramiteCertificacion.tramitePasoActual
    const configuracion = tramitePaso.nodo.configuracion as ConfiguracionPpeDto

    const headersPPE = await this.obtenerCabecerasPeticionPpe(
      tramiteCertificacion.tramite.idEntidad,
      configuracion.credencialPpe,
      configuracion.credencialPpte,
      transaccion
    )

    const response = await this.ppeService.getEstadoTransaccion(
      tramitePago.codigoTransaccion,
      headersPPE
    )

    const estadoPpe = response.datos.estado as EstadoPPE

    const estadosNotificacion = [
      EstadoPPE.PROCESADO,
      EstadoPPE.FALLIDO,
      EstadoPPE.ANULADO,
      EstadoPPE.EXPIRADO,
    ]

    if (estadosNotificacion.includes(estadoPpe)) {
      const estadoPago = estadosPago.get(estadoPpe)
      await this.tramitePagoService.actualizar(
        tramitePago.id,
        { estadoPpe },
        USUARIO_SISTEMA,
        transaccion
      )
      await this.tramitePasoService.actualizar(
        tramitePaso.id,
        { estadoEditable: estadoPago },
        USUARIO_SISTEMA,
        transaccion
      )
      return estadoPago
    }
  }
}
