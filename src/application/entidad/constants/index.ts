import { Status } from '../../../common/constants'

export const EntidadEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
  BORRADO: Status.DELETE,
}

export const CatalogoEntidadEstado = {
  ACTIVO: Status.ACTIVE,
  SINCRONIZADO: Status.SYNCHRONIZED,
  INACTIVO: Status.INACTIVE,
}

export const CatalogoCategoriaEstado = {
  ACTIVO: Status.ACTIVE,
  SINCRONIZADO: Status.SYNCHRONIZED,
  INACTIVO: Status.INACTIVE,
}

export const CatalogoTramiteCategoriaEstado = {
  ACTIVO: Status.ACTIVE,
  SINCRONIZADO: Status.SYNCHRONIZED,
  INACTIVO: Status.INACTIVE,
}

export const CierreEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
}

export const PeticionEstado = {
  PUBLICADO: Status.PUBLISHED,
  INACTIVO: Status.INACTIVE,
  BORRADO: Status.DELETE,
}

export const CredencialEstado = {
  PUBLICADO: Status.PUBLISHED,
  INACTIVO: Status.INACTIVE,
  BORRADO: Status.DELETE,
}

export const ArchivoEstado = {
  ACTIVO: Status.ACTIVE,
  INACTIVO: Status.INACTIVE,
  BORRADO: Status.DELETE,
}

export enum TipoPeticionEnum {
  EXTERNO = 'EXTERNO',
  INTERNO = 'INTERNO',
  CIFRADO = 'CIFRADO',
}

export enum AmbienteEjecucion {
  TEST = 'TEST',
  PROD = 'PROD',
}

export enum MetodoPeticionEnum {
  GET = 'GET',
  POST = 'POST',
}

export enum TipoCredencial {
  LLAVE = 'LLAVE',
  TOKEN = 'TOKEN',
  CERTIFICADO = 'CERTIFICADO',
}

export enum EstadoFormulario {
  INACTIVO = Status.INACTIVE,
  BORRADO = Status.DELETE,
  PUBLICADO = Status.PUBLISHED,
  DESPUBLICADO = Status.UNPUBLISHED,
}

export enum TipoFormulario {
  FORMULARIO = 'FORMULARIO',
  CERTIFICADO = 'CERTIFICADO',
}

export enum EstadoCampo {
  ACTIVO = Status.ACTIVE,
  INACTIVO = Status.INACTIVE,
}

export enum EstadoObjeto {
  ACTIVO = Status.ACTIVE,
  INACTIVO = Status.INACTIVE,
}

export enum TipoComponente {
  SECCION = 'seccion',
  OBJETO = 'objeto',
  TABLA = 'tabla',
  ENCABEZADO = 'encabezado',
  PIE_PAGINA = 'pie-pagina',
  TEXTO_ENRIQUECIDO = 'texto-enriquecido',
}

export enum TipoSeleccion {
  SIMPLE = 'seleccion-simple',
  MULTIPLE = 'seleccion-multiple',
  RADIO = 'radio-simple',
  CHECKLIST = 'checkbox-multiple',
  AUTOCOMPLETADO = 'autocompletado',
}

export enum TipoCampo {
  TEXTO = 'texto',
  AREA_TEXTO = 'area-texto',
  NUMERO = 'numero',
  FECHA = 'fecha',
  CHECK = 'check',
  SELECCION = 'seleccion',
  ARCHIVO = 'archivo',
  TITULO = 'titulo',
  ENLACE = 'enlace',
  INFORMACION = 'informacion',
  IMAGEN = 'imagen',
  TEXTO_ENRIQUECIDO = 'texto-enriquecido',
  HORA = 'hora',
  CONTEXTO = 'contexto',
  QR = 'qr',
  MAPA = 'mapa',
  LOGO = 'logo',
}

export enum TipoArchivo {
  DOCUMENTOS = 'DOCUMENTOS',
  IMAGENES = 'IMAGENES',
}

export enum TipoGruposExtensiones {
  DOCUMENTOS = 'E-DOC',
  IMAGENES = 'E-IMG',
}

export enum CategoriaCampo {
  ENTRADA = 'entrada',
  SELECCIONABLE = 'seleccionable',
  PRESENTADOR = 'presentador',
  CONTEXTO = 'contexto',
}

export enum TipoValidacion {
  TEXTO = 'texto',
  NUMERICO = 'numerico',
  ALFANUMERICO = 'alfanumerico',
  FECHA = 'fecha',
  EMAIL = 'email',
  ENLACE = 'enlace',
  NRO_DOCUMENTO = 'nroDocumento',
  PERSONALIZADO = 'personalizado',
}

export const TipoArchivoEntidad = {
  LOGO: 'LOGO',
  MARCA_DE_AGUA: 'MARCA DE AGUA',
  FORMULARIO: 'FORMULARIO',
}

export const CamposEspecialesFormulario: Set<TipoCampo> = new Set([
  TipoCampo.ARCHIVO,
  TipoCampo.SELECCION,
])

export const CamposEspecialesCertificado: Set<TipoCampo> = new Set([
  TipoCampo.QR,
])
