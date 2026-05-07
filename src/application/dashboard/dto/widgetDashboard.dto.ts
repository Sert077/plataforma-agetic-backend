import { NotificacionesDto } from './notificacion.dto'

export class WidgetDashboardDto {
  id: string
  posicion: number
  titulo: string
  subtitulo: string
  tipo: string
  icono: string
  estatico: boolean
  codigo?: string
  logo: string
  url: string
  notificaciones: Partial<NotificacionesDto>[]
  total?: number
}
