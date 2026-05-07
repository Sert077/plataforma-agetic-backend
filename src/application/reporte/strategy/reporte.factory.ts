import { Injectable, NotFoundException } from '@nestjs/common'
import { ReportePlataformaStrategy } from './reporte-plataforma.strategy'
import { ReporteEntidadStrategy } from './reporte-entidad.strategy'
import { ReporteUnidadStrategy } from './reporte-unidad.strategy'
import { ReporteSupervisorStrategy } from './reporte-supervisor.strategy'
import { ReporteStrategy } from '../interface/reporte.interface'
import { RolEnum } from '@/core/authorization/rol.enum'

@Injectable()
export class ReporteFactory {
  private reporteStrategys: Record<string, ReporteStrategy>
  constructor(
    private readonly reportePlataformaStrategy: ReportePlataformaStrategy,
    private readonly reporteEntidadStrategy: ReporteEntidadStrategy,
    private readonly reporteSupervisorStrategy: ReporteSupervisorStrategy,
    private readonly reporteUnidadStrategy: ReporteUnidadStrategy
  ) {
    this.reporteStrategys = {
      [RolEnum.ADMINISTRADOR_PLATAFORMA]: this.reportePlataformaStrategy,
      [RolEnum.ADMINISTRADOR_ENTIDAD]: this.reporteEntidadStrategy,
      [RolEnum.ADMINISTRADOR_UNIDAD]: this.reporteUnidadStrategy,
      [RolEnum.SUPERVISOR]: this.reporteSupervisorStrategy,
    }
  }

  obtenerEstrategiaReporte(rol: RolEnum): ReporteStrategy {
    const estrategia = this.reporteStrategys[rol]
    if (!estrategia) {
      throw new NotFoundException(`No existe estrategia para el reporte ${rol}`)
    }
    return estrategia
  }
}
