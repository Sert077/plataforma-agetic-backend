import { Module } from '@nestjs/common'
import { DashboardController } from './controller/dashboard.controller'
import { DashboardService } from './service/dashboard.service'
import { EntidadModule } from '../entidad/entidad.module'
import { UsuarioModule } from '@/core/usuario/usuario.module'
import { TramiteModule } from '../tramite/tramite.module'

@Module({
  controllers: [DashboardController],
  providers: [DashboardService],
  imports: [EntidadModule, UsuarioModule, TramiteModule],
})
export class DashboardModule {}
