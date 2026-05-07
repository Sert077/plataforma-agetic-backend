import { Module } from '@nestjs/common'
import { ReporteController } from './controller/reporte.controller'
import { ReporteService } from './service/reporte.service'
import { ReporteFactory } from './strategy/reporte.factory'
import { ReporteEntidadStrategy } from './strategy/reporte-entidad.strategy'
import { ReporteUnidadStrategy } from './strategy/reporte-unidad.strategy'
import { ReportePlataformaStrategy } from './strategy/reporte-plataforma.strategy'
import { ReporteSupervisorStrategy } from './strategy/reporte-supervisor.strategy'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ReporteView } from './view/reporte.entity'
import { ReporteRepository } from './repository/reporte.repository'
import { TramiteModule } from '../tramite/tramite.module'
import { UsuarioModule } from '@/core/usuario/usuario.module'
import { EntidadModule } from '../entidad/entidad.module'

@Module({
  controllers: [ReporteController],
  providers: [
    ReporteService,
    ReporteFactory,
    ReporteEntidadStrategy,
    ReporteUnidadStrategy,
    ReporteSupervisorStrategy,
    ReportePlataformaStrategy,
    ReporteRepository,
  ],
  imports: [
    TypeOrmModule.forFeature([ReporteView]),
    TramiteModule,
    UsuarioModule,
    EntidadModule,
  ],
})
export class ReporteModule {}
