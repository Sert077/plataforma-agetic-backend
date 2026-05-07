import { RolEnum } from '@/core/authorization/rol.enum'
import dotenv from 'dotenv'
import packageJson from '../../../package.json'

dotenv.config()
// swagger config
export const SWAGGER_API_ROOT = process.env.SWAGGER_API_ROOT || 'api/docs'
export const SWAGGER_API_NAME = process.env.SWAGGER_API_NAME || 'Proyecto base'
export const SWAGGER_API_DESCRIPTION =
  process.env.SWAGGER_API_DESCRIPTION || 'Documentación de proyecto base'

export const SWAGGER_API_CURRENT_VERSION =
  process.env.SWAGGER_API_CURRENT_VERSION || '1.0'

export const PREFIJO_CAMPO_SESION = 'ssndt'

export const CODIGO_SESION_SOLICITANTE = 'SSNDTSOLICITANTE'
export const CODIGO_SESION_OPERADOR = 'SSNDTOPERADOR'

export const CODIGO_VARIABLES_GLOBALES = 'GLBLDTVARIABLES'

export const SYNC_LIMIT = process.env.SYNC_LIMIT
  ? Number(process.env.SYNC_LIMIT)
  : 10
export const SYNC_TTL = process.env.SYNC_TTL ? Number(process.env.SYNC_TTL) : 60

export const BODY_LIMIT_REQUEST = process.env.BODY_LIMIT_REQUEST
  ? Number(process.env.BODY_LIMIT_REQUEST)
  : 2

export const EMPTY_STRING = ''

export const MetadataKey = {
  INTEGRITY: 'integridadFormulario',
}

export const siteName = packageJson.description

// Versiones por defecto MAYOR.MENOR.PARCHE
export const DEFAULT_MAYOR_VERSION = 1
export const DEFAULT_MINOR_VERSION = 0

export const PROFUNDIDAD_UNIDAD_CERTIFICADORA = 1
export const rolesAgencia: string[] = [RolEnum.OPERADOR, RolEnum.SUPERVISOR]

export enum Status {
  CREATE = 'CREADO',
  ACTIVE = 'ACTIVO',
  INACTIVE = 'INACTIVO',
  PENDING = 'PENDIENTE',
  DELETE = 'BORRADO',
  SYNCHRONIZED = 'SINCRONIZADO',
  PUBLISHED = 'PUBLICADO',
  UNPUBLISHED = 'DESPUBLICADO',
  PROCESSED = 'PROCESADO',
  PROCESSING = 'EN_PROCESO',
  FAILED = 'FALLIDO',
  EXPIRED = 'EXPIRADO',
  CANCELLED = 'ANULADO',
  CANCELLED_PARTIAL = 'ANULADO_PARCIAL',
  RECHAZADO = 'RECHAZADO',
  APROBADO = 'APROBADO',
  FIRMADO = 'FIRMADO',
  SOLICITADO = 'SOLICITADO',
  BORRADOR = 'BORRADOR',
  CERTIFICADO = 'CERTIFICADO',
  OBSERVADO = 'OBSERVADO',
  FINALIZADO = 'FINALIZADO',
  ENVIADO = 'ENVIADO',
  VALIDADO = 'VALIDADO',
}

export enum Order {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum TipoDocumento {
  CI = 'CI',
  PASAPORTE = 'PASAPORTE',
  CIE = 'CIE',
  OTRO = 'OTRO',
}

export enum Genero {
  MASCULINO = 'M',
  FEMENINO = 'F',
  OTRO = 'OTRO',
}

export enum Transaccion {
  CREAR = 'CREAR',
  ACTUALIZAR = 'ACTUALIZAR',
}

export enum CategoriaPeticion {
  OPCIONES = 'OPCIONES',
  RECUPERACION = 'RECUPERACION',
  NOTIFICACION = 'NOTIFICACION',
}

export enum PlantillaPdf {
  CERTIFICADO = 'certificado',
  FORMULARIO = 'formulario',
}
export enum StatusBandejaTramitePaso {
  PARA = 'PARA',
  EN_CURSO = 'EN_CURSO',
  CONCLUIDO = 'CONCLUIDO',
  ERROR = 'ERROR',
}

export enum StatusEjecucion {
  CORRECTO = 'CORRECTO',
  ERROR = 'ERROR',
}

export const ESTADO_EDITABLE_INICIAL = 'PENDIENTE_EJECUCION'

export const USUARIO_SISTEMA = '602e5dd3-c40a-4852-a9e2-2b615b47ca90'
export const USUARIO_NORMAL = '78d85928-0bee-47c2-8af2-7ad92d87c0ad'

export enum TiposSocket {
  WSS_TRAMITE_ALERTA = 'WSS_TRAMITE_ALERTA',
  WSS_TRAMITE_UPDATE = 'WSS_TRAMITE_UPDATE',
}

export const SOCKET_EVENTS = {
  TRAMITE: {
    LIBERADO: 'tramite:liberado',
    RECLAMADO: 'tramite:reclamado',
    CONCLUIDO: 'tramite:concluido',
    RECHAZADO: 'tramite:rechazado',
    ELIMINADO: 'tramite:eliminado',
    CONCLUIDO_OPERADOR: 'tramite:concluido_operador',
  },
}
