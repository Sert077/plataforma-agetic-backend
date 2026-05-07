import { MarcaAguaImagenDto } from '@/core/external-services/reporteador/dto/reporteador.dto'
import { CategoriaCampo, TipoCampo, TipoSeleccion } from '../constants'

export interface ResultadoComponente {
  nombre: string
  tipo: string
  titulo: string
  multiple?: boolean
  mostrarEncabezado?: boolean
  valorDefecto?: string
  componentes?: ResultadoComponente[]
  estructura?:
    | {
        nombre: string
        titulo: string
        tipo: string
        columnas: number
        valor: any
        selectConfig?: SelectConfig
      }[]
    | EstructuraTabla
}

export interface SelectConfig {
  multiple: boolean
  opciones: Opciones[]
  componente: TipoSeleccion
  fuenteDatos: 'estatico' | 'dinamico'
  disposicion: string
}

export interface Opciones {
  nombre: string
  titulo: string
}

export interface EstructuraTabla {
  columnas: {
    nombre: string
    titulo: string
    tipo: TipoCampo
    categoria: CategoriaCampo
  }[]
  filas: Record<string, any>[]
}

export interface MetadataGeneradorPdf {
  idEntidad: string
  qrImage?: string
  marcaAgua?: MarcaAguaImagenDto
  vistaPrevia?: boolean
  esTest?: boolean
}

export interface EncabezadoFormPdf {
  cite: string
  nombreTramite: string
}
