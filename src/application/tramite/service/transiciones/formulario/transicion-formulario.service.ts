import { Conexion } from '@/application/flujo/entity/conexion.entity'
import { ConflictException, Injectable } from '@nestjs/common'
import { EstadoFormulario } from '../../../constants'
import { AccionFormulario, TransicionService } from '../class/transicion.class'
import { TramiteFormularioService } from './tramite-formulario.service'
import { NOTIFICACION_APROBACIONES_EVENT } from '@/core/external-services/aprobacionCD/aprobacionCD.service'
import { OnEvent } from '@nestjs/event-emitter'
import { NotificacionMultipleDto } from '@/core/external-services/aprobacionCD/dto/aprobacion.dto'
import { TramiteAprobacionEstado } from '@/application/tramite/constants'
import { USUARIO_SISTEMA } from '@/common/constants'
import { TramiteAprobacionService } from '../../tramite-aprobacion.service'

const accionesNotificacionAprobacion = new Map<
  TramiteAprobacionEstado,
  AccionFormulario
>([
  [TramiteAprobacionEstado.APROBADO, 'notificar_aprobado'],
  [TramiteAprobacionEstado.RECHAZADO, 'notificar_aprobacion_cancelado'],
  [TramiteAprobacionEstado.FALLIDO, 'notificar_aprobacion_fallido'],
])

export const obtenerAccionPorEstadoAprobacion = (
  estadoAprobacion: TramiteAprobacionEstado
) => {
  return accionesNotificacionAprobacion.get(estadoAprobacion)
}

@Injectable()
export class TransicionFormularioService extends TransicionService {
  constructor(
    private readonly tramiteformularioService: TramiteFormularioService,
    private readonly tramiteAprobacionService: TramiteAprobacionService
  ) {
    super({
      tipo: 'formulario',
      estadoInicial: EstadoFormulario.PENDIENTE,
      estadosAvance: [
        EstadoFormulario.ENVIADO,
        EstadoFormulario.OBSERVADO,
        EstadoFormulario.RECHAZADO,
      ],
      estados: {
        PENDIENTE: {
          reclamar: {
            accion: 'onReclamar',
            estadoSiguiente: EstadoFormulario.EN_PROCESO,
          },
        },
        EN_PROCESO: {
          guardar: {
            accion: 'onGuardar',
            estadoSiguiente: EstadoFormulario.VALIDADO,
          },
          observar: {
            accion: 'onObservar',
            estadoSiguiente: EstadoFormulario.OBSERVADO,
          },
          rechazar: {
            accion: 'onRechazar',
            estadoSiguiente: EstadoFormulario.RECHAZADO,
          },
        },
        VALIDADO: {
          continuar: {
            accion: 'onContinuar',
            estadoSiguiente: EstadoFormulario.ENVIADO,
          },
          observar: {
            accion: 'onObservar',
            estadoSiguiente: EstadoFormulario.OBSERVADO,
          },
          rechazar: {
            accion: 'onRechazar',
            estadoSiguiente: EstadoFormulario.RECHAZADO,
          },
          solicitar_aprobacion: {
            accion: 'onSolicitarAprobacion',
            estadoSiguiente: EstadoFormulario.SOLICITADO_APROBACION,
          },
          firmar: {
            accion: 'onFirmar',
            estadoSiguiente: EstadoFormulario.FIRMADO,
          },
          guardar: {
            accion: 'onGuardar',
            estadoSiguiente: EstadoFormulario.VALIDADO,
          },
        },
        SOLICITADO_APROBACION: {
          notificar_aprobado: {
            accion: 'onNotificar',
            estadoSiguiente: EstadoFormulario.APROBADO,
          },
          notificar_aprobacion_cancelado: {
            accion: 'onNotificar',
            estadoSiguiente: EstadoFormulario.CANCELADO_APROBACION,
          },
          notificar_aprobacion_fallido: {
            accion: 'onNotificar',
            estadoSiguiente: EstadoFormulario.FALLIDO_APROBACION,
          },
          guardar: {
            accion: 'onGuardar',
            estadoSiguiente: EstadoFormulario.VALIDADO,
          },
        },
        FIRMADO: {
          continuar: {
            accion: 'onContinuar',
            estadoSiguiente: EstadoFormulario.ENVIADO,
          },
        },
        APROBADO: {
          continuar: {
            accion: 'onContinuar',
            estadoSiguiente: EstadoFormulario.ENVIADO,
          },
        },
        FALLIDO_APROBACION: {
          guardar: {
            accion: 'onGuardar',
            estadoSiguiente: EstadoFormulario.VALIDADO,
          },
        },
        CANCELADO_APROBACION: {
          guardar: {
            accion: 'onGuardar',
            estadoSiguiente: EstadoFormulario.VALIDADO,
          },
        },
      },
      acciones: {
        onReclamar: tramiteformularioService.reclamarTramite.bind(
          tramiteformularioService
        ),
        onContinuar: tramiteformularioService.continuarFormulario.bind(
          tramiteformularioService
        ),
        onRechazar: tramiteformularioService.rechazarFormulario.bind(
          tramiteformularioService
        ),
        onObservar: tramiteformularioService.observarFormulario.bind(
          tramiteformularioService
        ),
        onGuardar: tramiteformularioService.guardaFormulario.bind(
          tramiteformularioService
        ),
        onSolicitarAprobacion:
          tramiteformularioService.solicitarAprobacionFormulario.bind(
            tramiteformularioService
          ),
        onNotificar: tramiteformularioService.procesarNotificacion.bind(
          tramiteformularioService
        ),
        onFirmar: tramiteformularioService.firmaFormulario.bind(
          tramiteformularioService
        ),
      },
      obtenerIdNodoSiguiente: (conexiones: Conexion[], accion: string) => {
        const conexion = conexiones.find(
          (conexion) => conexion.tipo === accion.toUpperCase()
        )
        if (!conexion) {
          throw new ConflictException(
            'No se encontró una conexión de salida para esta acción.'
          )
        }
        return conexion.destino
      },
    })
  }

  @OnEvent(NOTIFICACION_APROBACIONES_EVENT)
  async handleNotificacionAprobaciones(
    notificacionMultipleDto: NotificacionMultipleDto
  ) {
    const item = notificacionMultipleDto.documentos[0]

    const tramiteAprobacion =
      await this.tramiteAprobacionService.buscarPorUuidDocumento(
        item.uuidDocumento
      )

    const estado = !notificacionMultipleDto.aceptado
      ? TramiteAprobacionEstado.RECHAZADO
      : item.introducido
        ? TramiteAprobacionEstado.APROBADO
        : TramiteAprobacionEstado.FALLIDO

    const accion = obtenerAccionPorEstadoAprobacion(
      estado as TramiteAprobacionEstado
    )

    if (!accion) {
      throw new ConflictException(
        'No se encontró una acción para el estado notificado'
      )
    }

    await this.ejecutar(accion, {
      idTramiteCertificacion:
        tramiteAprobacion.tramiteArchivo.idTramiteCertificacion,
      item: notificacionMultipleDto.documentos[0],
      tramiteAprobacion,
      estado: estado,
      session: {
        usuarioAuditoria: USUARIO_SISTEMA,
        idRol: 'id-sistema',
        nombreRol: 'Sistema',
      },
    })
  }
}
