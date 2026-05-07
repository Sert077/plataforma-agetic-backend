export class GobBoEntidadDto {
  id_entidad: number
  denominacion: string
  sigla: string
  logo: string
  codigo: number
  url?: string
  telefono?: string
  correo_electronico?: string
  descripcion?: string
  mision?: string
  vision?: string
  objetivos?: string
  organigrama_imagen?: string
}

export class GobBoTramiteDto {
  id_entidad: number
  id_tramite: number
  slug_tramite: string
  nombre: string
  sigla: string
  descripcion: string
  categorias?: string[]
}

export class GobBoCategoriaDto {
  id: number
  nombre: string
  slug: string
  descripcion: string
  icono: string
}

export class ObtenerCategoriasDto {
  total: number
  finalizado: string
  mensaje: string
  datos: GobBoCategoriaDto[]
}

export class ObtenerEntidadesDto {
  total: number
  finalizado: string
  mensaje: string
  datos: GobBoEntidadDto[]
}

export class ObtenerEntidadDto {
  finalizado: string
  mensaje: string
  datos: GobBoEntidadDto
}

export class ObtenerTramitesDto {
  finalizado: string
  mensaje: string
  datos: GobBoTramiteDto[]
  total: number
}

export interface GobBoTramiteDetalleDto {
  id: number
  nombre: string
  slug: string
  sigla: string
  descripcion: string
  es_presencial: boolean
  es_virtual: boolean
  documentos: Documento[]
  modalidades: Modalidade[]
}

export interface Documento {
  nombre: string
  tiene_vigencia: boolean
  vigencia: any
  unidad_tiempo: any
}

export interface Modalidade {
  id: number
  tipo: string
  publico: Publico[]
}

export interface Publico {
  tiene_costo: boolean
  nombre_publico_objetivo: string
  emision_factura: EmisionFactura
  forma_cobro: FormaCobro[]
  deposito_bancario: DepositoBancario[]
  costos: Costo[]
  requisitos: Requisito[]
}

export interface EmisionFactura {
  codigo: string
  nombre: string
}

export interface FormaCobro {
  codigo: string
  nombre: string
}

export interface DepositoBancario {
  nombre: string
  nro_cuenta: string
}

export interface Costo {
  concepto_pago: string
  costo: string
  moneda: Moneda
}

export interface Moneda {
  codigo: string
  nombre: string
}

export interface Requisito {
  comentario: string
  nombre: string
  entidad: any
}

export class ObtenerTramiteDto {
  finalizado: string
  mensaje: string
  datos: GobBoTramiteDetalleDto
}

export enum tipoTramiteEnum {
  TRC = 'TR-C', //Constancia
  TRR = 'TR-R', //Registro
  TRRYC = 'TR-RYC', //Registro y constancia
}

export class ParamTramiteDto {
  idEntidad: number
  tipoTramite: tipoTramiteEnum
  limite: number
  pagina: number
}
