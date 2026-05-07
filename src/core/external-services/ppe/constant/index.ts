export enum EstadoTramiteVSPPE {
  CANCELADO = 'EXPIRADO',
  PAGADO = 'PROCESADO',
  SOLICITUD_PAGO_GENERADA = 'EN_PROCESO',
  PAGO_FALLIDO = 'FALLIDO',
  PENDIENTE_DE_PAGO = 'CREADO',
}

export enum EstadoNotificacion {
  EXPIRADO = 'EXPIRADO',
  PROCESADO = 'PROCESADO',
  EN_PROCESO = 'EN_PROCESO',
  FALLIDO = 'FALLIDO',
  CREADO = 'CREADO',
  ANULADO = 'ANULADO',
}

export enum EventosPPE {
  CREADO = 'pago.creado',
  ANULADO = 'pago.anulado',
  PROCESADO = 'pago.procesado',
  FALLIDO = 'pago.fallido',
  EN_PROCESO = 'pago.en_proceso',
  EXPIRADO = 'pago.expirado',
}

export enum EstadoPPE {
  CREADO = 'CREADO',
  ANULADO = 'ANULADO',
  PROCESADO = 'PROCESADO',
  FALLIDO = 'FALLIDO',
  EN_PROCESO = 'EN_PROCESO',
  EXPIRADO = 'EXPIRADO',
}

export enum TipoDocumentoPPE {
  CI = 1,
  CIE = 2,
  PASAPORTE = 3,
  OTRO = 4, //Valor por defecto en ppe
  NIT = 5,
}
