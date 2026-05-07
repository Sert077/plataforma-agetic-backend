export class CrearTramiteArchivoDto {
  idTramitePaso: string
  idTramiteCertificacion: string
  idEntidad: string
  hash?: string
  tipo: string
  nombre?: string
  clave?: string
  firmado?: boolean
  metadata?: Record<string, any>
  id?: string
}

export class ActualizarTramiteArchivoDto {
  firmado?: boolean
  aprobado?: boolean
  estado?: string
  hash?: string
  metadata?: Record<string, any>
}
