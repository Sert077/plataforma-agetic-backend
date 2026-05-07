import { Nodo } from '@/application/flujo/entity/nodo.entity'

export interface TramiteCategoriasSincro {
  id_tramite: string
  categorias: string
}

export interface TramitePasoInfo {
  idTramitePaso: string
  estadoBandeja: string
  info: {
    entrada: { [key: string]: any }
    respuesta: { [key: string]: any }
    nodosSiguientes: Nodo[]
    estructuraSalida?: { [key: string]: any } | null
    respuestaSalida?: { [key: string]: any } | null
  }
  nombreNodo: string
  tipoNodo: string
  configuracion?: { [key: string]: any }
}
