import { TramitePaso } from '@/application/tramite/entity/tramite-paso.entity'
import { TramiteCertificacion } from '@/application/tramite/entity/tramite-certificacion.entity'
import { Persona } from '@/core/usuario/entity/persona.entity'
import { TramiteArchivo } from '@/application/tramite/entity/tramite-archivo.entity'
import { Nodo } from '../entity/nodo.entity'

export interface ListadoBandeja {
  solicitante: Persona
  tramiteCertificacion: TramiteCertificacion
  tramitePasoActual?: TramitePaso | null
  nombreEntidad?: string
  accion: boolean
  estado: string
  tieneCertificado?: boolean
}

export interface ResponsePasoTramiteCertificacion {
  idTramiteCertififcacion: string
  camino?: string
  codigo: string
  tieneObservaciones?: boolean
  tramite: {
    id: string
    nombre: string
    descripcion: string
    idEntidadRaiz?: string
  }
  tramitePasoActual: responseTramitePaso
  pasosAnteriores: responseTramitePaso[]
  nodosFuturos: Nodo[]
  esTest?: boolean
}

export interface responseTramitePaso {
  tramitePaso: TramitePaso
  detalle: any
  componente: any
  tramiteArchivos: TramiteArchivo | null
  editable: boolean
  visible?: boolean
}
