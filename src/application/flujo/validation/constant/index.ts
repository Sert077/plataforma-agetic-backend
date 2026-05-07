export interface ErrorNodo {
  idNodo: string
  nombreNodo: string
  tipoNodo: string
  errores: Set<string>
}

export interface MainVisitorContext {
  mapeoVisitorContext: Record<string, string[]>
  visitados: string[] // id de los nodos visitados
}

export enum EstadoConexionFin {
  INDETERMINADO = 'Indeterminado',
  CON_CONEXION = 'Con conexion al final',
  SIN_CONEXION = 'Sin conexion al final',
}
