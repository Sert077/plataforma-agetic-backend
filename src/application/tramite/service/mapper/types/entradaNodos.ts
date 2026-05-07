import {
  CODIGO_SESION_OPERADOR,
  CODIGO_SESION_SOLICITANTE,
} from '@/common/constants'

export type SesionType = 'solicitante' | 'operador'

export interface SesionDataType {
  sesionType: SesionType
  idUsuario: string
}

export interface IdsSesionType {
  idUsuarioSolicitante: string
  idUsuarioOperador?: string
}

export const codigoSesion: Record<SesionType, string> = {
  solicitante: CODIGO_SESION_SOLICITANTE,
  operador: CODIGO_SESION_OPERADOR,
}

export interface ObjetoSesionType {
  nombre: string
  componente: string
  datosSesion: SesionType
  estructura: {
    nombre: string
  }[]
}

export interface FormDetalleType {
  componente: string
  tipo: string
  multiple: boolean
  valores: Record<string, any>[]
}

export interface IntegridadFormDetalleType {
  componente: string
  tipo: string
  camposDeshabilitados: string[]
  hash: string
}

export interface CertificadoEntradaType {
  certificadoDetalle: Record<string, FormDetalleType>
  infoAdicionalQr: Record<string, any>
}

export interface FormularioEntradaType {
  formularioDetalle: Record<string, FormDetalleType>
  integridadFormDetalle: Record<string, IntegridadFormDetalleType>
}

export interface MensajeriaEntradaType {
  correoDestinatario: string
  contextoCuerpo: Record<string, any>
}

export interface DecisionEntradaType {
  contextoDecision: Record<string, any>
}

export interface DerivadorEntradaType {
  contextoDerivacion: Record<string, any>
}

export interface TareaEntradaType {
  contextoExterno: Record<string, any>
  listasOrigen: Record<string, any[]>
}

export interface PPEEntradaType {
  precios: Record<string, any>
}

export interface IopEntradaType {
  parametros: Record<string, any>
  parametrosRuta: Record<string, any>
  body: Record<string, any>
}
