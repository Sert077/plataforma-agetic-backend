import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { USUARIO_SISTEMA } from '@/common/constants'
import { EstadoPPE } from '@/core/external-services/ppe/constant'
import { NotificacionDto } from '@/core/external-services/ppe/dto/notificacion.dto'
import { NOTIFICACION_PPE_EVENT } from '@/core/external-services/ppe/ppe.service'
import { ConflictException, Injectable } from '@nestjs/common'
import { OnEvent } from '@nestjs/event-emitter'
import { EstadoPago } from '../../../constants'
import { AccionPago, TransicionService } from '../class/transicion.class'
import { TramitePpeService } from './tramite-ppe.service'

const accionesNotificacionPpe = new Map<EstadoPPE, AccionPago>([
  [EstadoPPE.PROCESADO, 'notificar_pagado'],
  [EstadoPPE.FALLIDO, 'notificar_pago_fallido'],
  [EstadoPPE.ANULADO, 'notificar_pago_anulado'],
  [EstadoPPE.EXPIRADO, 'notificar_pago_expirado'],
])

export const obtenerAccionPorEstadoPpe = (estadoPpe: EstadoPPE) => {
  return accionesNotificacionPpe.get(estadoPpe)
}

@Injectable()
export class TransicionPagoService extends TransicionService {
  constructor(private readonly tramitePpeService: TramitePpeService) {
    super({
      tipo: 'ppe',
      estadoInicial: EstadoPago.PENDIENTE_DE_PAGO,
      estadosAvance: [EstadoPago.PAGADO_VERIFICADO],
      estados: {
        PENDIENTE_DE_PAGO: {
          pagar: {
            accion: 'onPagar',
            estadoSiguiente: EstadoPago.SOLICITUD_PAGO_GENERADA,
          },
        },
        SOLICITUD_PAGO_GENERADA: {
          notificar_pagado: {
            accion: 'onNotificar',
            estadoSiguiente: EstadoPago.PAGADO,
          },
          notificar_pago_fallido: {
            accion: 'onNotificar',
            estadoSiguiente: EstadoPago.PAGO_FALLIDO,
          },
          notificar_pago_anulado: {
            accion: 'onNotificar',
            estadoSiguiente: EstadoPago.PAGO_ANULADO,
          },
          notificar_pago_expirado: {
            accion: 'onNotificar',
            estadoSiguiente: EstadoPago.PAGO_EXPIRADO,
          },
        },
        PAGADO: {
          continuar: {
            accion: 'onContinuar',
            estadoSiguiente: EstadoPago.PAGADO_VERIFICADO,
          },
        },
        PAGO_FALLIDO: {
          pagar: {
            accion: 'onPagar',
            estadoSiguiente: EstadoPago.SOLICITUD_PAGO_GENERADA,
          },
        },
        PAGO_ANULADO: {
          pagar: {
            accion: 'onPagar',
            estadoSiguiente: EstadoPago.SOLICITUD_PAGO_GENERADA,
          },
        },
        PAGO_EXPIRADO: {
          pagar: {
            accion: 'onPagar',
            estadoSiguiente: EstadoPago.SOLICITUD_PAGO_GENERADA,
          },
        },
      },
      acciones: {
        onPagar: tramitePpeService.pagar.bind(tramitePpeService),
        onNotificar: tramitePpeService.notificar.bind(tramitePpeService),
        onContinuar:
          tramitePpeService.continuarPagoExitoso.bind(tramitePpeService),
      },
      obtenerIdNodoSiguiente: (conexiones: Conexion[]) => conexiones[0].destino,
    })
  }

  @OnEvent(NOTIFICACION_PPE_EVENT)
  async handleNotificacionPPE(notificacionPPE: NotificacionDto) {
    const { id: idTramiteCertificacion } =
      await this.tramiteCertificacionService.buscarPorCodigoTransaccion(
        notificacionPPE.codigoSeguimiento
      )

    const accion = obtenerAccionPorEstadoPpe(
      notificacionPPE.estado as EstadoPPE
    )

    if (!accion) {
      throw new ConflictException(
        'No se encontró una acción para el estado notificado'
      )
    }

    await this.ejecutar(accion, {
      idTramiteCertificacion,
      notificacionPPE,
      session: {
        usuarioAuditoria: USUARIO_SISTEMA,
        idRol: 'id-sistema',
        nombreRol: 'Sistema',
      },
    })
  }
}
