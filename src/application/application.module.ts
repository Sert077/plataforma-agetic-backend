import { Module } from '@nestjs/common'

import { EntidadModule } from './entidad/entidad.module'
import { FlujoModule } from './flujo/flujo.module'
import { ParametroModule } from './parametro/parametro.module'
import { TramiteModule } from './tramite/tramite.module'
import { DashboardModule } from './dashboard/dashboard.module'
import { ReporteModule } from './reporte/reporte.module'

@Module({
  imports: [
    ParametroModule,
    EntidadModule,
    TramiteModule,
    FlujoModule,
    DashboardModule,
    ReporteModule,
  ],
})
export class ApplicationModule {}
