export interface IRespuestaSolicitud {
  link: string
}

export interface IAprobacionVerificar {
  archivo: string
}

export type IRespuestaVerificarRegistros = {
  fechaSolicitud: string
  nombres: string
  primerApellido: string
  segundoApellido: string
  descripcion: string
  timestamp: any
  nroDocumento: string
  clienteId: string
}

export type IRespuestaVerificar = {
  verificacionExitosa: boolean
  registros: IRespuestaVerificarRegistros[]
}

export type ISolicitudMultiple = {
  idTramite: string
  accessToken: string
  documentos: IDatosDocumento[]
}

export type IDatosDocumento = {
  tipoDocumento: string
  hashDocumento: string
  descripcion: string
  documento: string
  uuidDocumento: string
}
