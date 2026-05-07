export class NotificacionesDto {
  metadata: MetadataContentDto
  codigo?: string
}

export class MetadataContentDto {
  tipo: string
  fecha: string
  titulo: string
  subtitulo: string
  estado?: string
  entidad?: string
}
