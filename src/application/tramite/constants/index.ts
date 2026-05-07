import { NodoTipo } from '@/application/flujo/constant'
import { Status } from '../../../common/constants'
import { config } from 'dotenv'
config()

export const CatalogoTramiteEstado = {
  ACTIVO: Status.ACTIVE,
  SINCRONIZADO: Status.SYNCHRONIZED,
  INACTIVO: Status.INACTIVE,
}

export const TramiteEstado = {
  INACTIVO: Status.INACTIVE,
  BORRADO: Status.DELETE,
  PUBLICADO: Status.PUBLISHED,
}

export const BitacoraEstado = {
  INACTIVO: Status.INACTIVE,
  ACTIVO: Status.ACTIVE,
}

export const ObservacionTramiteEstado = {
  INACTIVO: Status.INACTIVE,
  ACTIVO: Status.ACTIVE,
}

export const TramiteCertificacionEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
  BORRADOR: Status.BORRADOR,
  RECHAZADO: Status.RECHAZADO,
  ANULADO: Status.CANCELLED,
  OBSERVADO: Status.OBSERVADO,
  FINALIZADO: Status.FINALIZADO,
}

export const TramitePagoEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export const TramitePasoEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export const TramiteProductoEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export enum tipoTramiteEnum {
  TRC = 'TR-C', //Constancia
  TRR = 'TR-R', //Registro
  TRRYC = 'TR-RYC', //Registro y constancia
}

export enum TramiteCertificacionTipo {
  TEST = 'test',
  PRODUCCION = 'produccion',
}

export const nodosTipoAutomaticos = [
  NodoTipo.INICIO,
  NodoTipo.FIN,
  NodoTipo.IOP,
  NodoTipo.IOP_CIFRADO,
  NodoTipo.MENSAJERIA,
  NodoTipo.CERTIFICADO,
  NodoTipo.DECISION,
  NodoTipo.TAREA,
  NodoTipo.DERIVADOR,
]

export const TramiteArchivoEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export const TramitePasoOperadorEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export enum TramiteAprobacionEstado {
  SOLICITADO = Status.SOLICITADO,
  RECHAZADO = Status.RECHAZADO,
  APROBADO = Status.APROBADO,
  FALLIDO = Status.FAILED,
}

export enum TipoTramiteArchivoEnum {
  FORMULARIO = 'FORMULARIO DETALLE',
  RESPALDO = 'DOCUMENTO RESPALDO',
  CERTIFICADO = 'CERTIFICADO',
  FORMULARIO_PDF = 'FORMULARIO DETALLE PDF',
}

export const NotificacionEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export const TramiteEntidadEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export const DecisionEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export const EstadoPpe = {
  PROCESADO: Status.PROCESSED,
  FALLIDO: Status.FAILED,
  EN_PROCESO: Status.PROCESSING,
  EXPIRADO: Status.EXPIRED,
  CREADO: Status.CREATE,
  ANULADO: Status.CANCELLED,
}

export type EstadoNodo =
  | EstadoFormulario
  | EstadoIop
  | EstadoDecision
  | EstadoPago
  | EstadoCertificado
  | EstadoMensajeria

export enum EstadoFormulario {
  PENDIENTE = Status.PENDING, //(Sin asignación)
  EN_PROCESO = Status.PROCESSING, //(Asignado)
  APROBADO = Status.APROBADO,
  FIRMADO = Status.FIRMADO,
  OBSERVADO = Status.OBSERVADO,
  RECHAZADO = Status.RECHAZADO,
  ENVIADO = Status.ENVIADO,
  VALIDADO = Status.VALIDADO,
  SOLICITADO_APROBACION = 'SOLICITADO_APROBACION',
  CANCELADO_APROBACION = 'CANCELADO_APROBACION',
  FALLIDO_APROBACION = 'FALLIDO_APROBACION',
}

export enum EstadoDecision {
  EVALUACION_EN_CURSO = 'EVALUACION_EN_CURSO',
  EVALUACION_EXITOSA = 'EVALUACION_EXITOSA',
  EVALUACION_FALLIDA = 'EVALUACION_FALLIDA',
}

export enum EstadoDerivador {
  DERIVACION_EN_CURSO = 'DERIVACION_EN_CURSO',
  DERIVACION_EXITOSA = 'DERIVACION_EXITOSA',
  DERIVACION_FALLIDA = 'DERIVACION_FALLIDA',
}

export enum EstadoTarea {
  TAREA_EN_CURSO = 'TAREA_EN_CURSO',
  TAREA_EXITOSA = 'TAREA_EXITOSA',
  TAREA_FALLIDA = 'TAREA_FALLIDA',
  TAREA_FORZADA = 'TAREA_FORZADA',
}

export enum EstadoIop {
  PETICION_EN_CURSO = 'PETICION_EN_CURSO',
  PETICION_EXITOSA = 'PETICION_EXITOSA',
  PETICION_FALLIDA = 'PETICION_FALLIDA',
  SERVICIO_NO_DISPONIBLE = 'SERVICIO_NO_DISPONIBLE',
  PETICION_FORZADA = 'PETICION_FORZADA',
  PETICION_NOTIFICACION = 'PENDIENTE_NOTIFICACION',
  NOTIFICACION_EN_CURSO = 'NOTIFICACION_EN_CURSO',
  NOTIFICACION_EXITOSA = 'NOTIFICACION_EXITOSA',
  NOTIFICACION_FALLIDA = 'NOTIFICACION_FALLIDA',
  NOTIFICACION_EXPIRADA = 'NOTIFICACION_EXPIRADA',
}

export enum EstadoPago {
  PENDIENTE_DE_PAGO = 'PENDIENTE_DE_PAGO',
  SOLICITUD_PAGO_GENERADA = 'SOLICITUD_PAGO_GENERADA',
  PAGADO = 'PAGADO',
  PAGO_FALLIDO = 'PAGO_FALLIDO',
  PAGO_ANULADO = 'PAGO_ANULADO',
  PAGO_EXPIRADO = 'PAGO_EXPIRADO',
  PAGADO_VERIFICADO = 'PAGADO_VERIFICADO',
}

export enum EstadoCertificado {
  CERTIFICADO_GENERADO = 'CERTIFICADO_GENERADO',
  PARA_FIRMA = 'PARA_FIRMA',
  CERTIFICACION_EXITOSA = 'CERTIFICACION_EXITOSA',
  CERTIFICACION_FALLIDA = 'CERTIFICACION_FALLIDA',
  SERVICIO_NO_DISPONIBLE = 'SERVICIO_NO_DISPONIBLE',
  CERTIFICADO_ANULADO = 'CERTIFICADO_ANULADO',
}

export enum EstadoMensajeria {
  MENSAJE_ENVIADO = 'MENSAJE_ENVIADO',
  ENVIO_FALLIDO = 'ENVIO_FALLIDO',
  SERVICIO_NO_DISPONIBLE = 'SERVICIO_NO_DISPONIBLE',
}

export enum EstadoNodoInicio {
  INICIADO = 'INICIADO',
}

export enum EstadoNodoFin {
  CONCLUIDO = 'CONCLUIDO',
}

export enum CaminoTramiteCertificacion {
  NORMAL = 'NORMAL',
  OBSERVADO = 'OBSERVADO',
  RECHAZADO = 'RECHAZADO',
}

export const filtrosBandejaSolicitante = {
  pendientes: {
    camino: CaminoTramiteCertificacion.NORMAL,
    estados: [
      TramiteCertificacionEstado.ACTIVO,
      TramiteCertificacionEstado.BORRADOR,
      TramiteCertificacionEstado.OBSERVADO,
    ],
  },
  concluidos: {
    camino: CaminoTramiteCertificacion.NORMAL,
    estados: [
      TramiteCertificacionEstado.FINALIZADO,
      TramiteCertificacionEstado.ANULADO,
    ],
  },
  rechazados: {
    camino: CaminoTramiteCertificacion.RECHAZADO,
    estados: [
      TramiteCertificacionEstado.RECHAZADO,
      TramiteCertificacionEstado.FINALIZADO,
    ],
  },
}

export const estadosBandejaOperador = {
  pendientes: [
    EstadoFormulario.EN_PROCESO,
    EstadoFormulario.VALIDADO,
    EstadoFormulario.APROBADO,
    EstadoFormulario.FIRMADO,
    EstadoFormulario.SOLICITADO_APROBACION,
    EstadoFormulario.CANCELADO_APROBACION,
    EstadoFormulario.FALLIDO_APROBACION,
    EstadoFormulario.OBSERVADO,
  ],
  concluidos: [
    EstadoFormulario.ENVIADO,
    EstadoCertificado.CERTIFICACION_EXITOSA,
  ],
  rechazados: [EstadoFormulario.RECHAZADO],
  'para-firma': [EstadoCertificado.PARA_FIRMA],
}

export const TiposNodosAExcluirParaSolicitante = [
  NodoTipo.DECISION,
  NodoTipo.MENSAJERIA,
  NodoTipo.TAREA,
  NodoTipo.DERIVADOR,
  NodoTipo.IOP_CIFRADO,
]

export enum AccionTramitePaso {
  FORZAR = 'FORZAR',
  DERIVAR = 'DERIVAR',
  LIBERAR = 'LIBERAR',
}

export interface Populares {
  nombre: string
  cantidad: number
}

export const ListaBlancaDominios = (
  process.env.LISTA_BLANCA_DOMINIOS || ''
).split(',')
