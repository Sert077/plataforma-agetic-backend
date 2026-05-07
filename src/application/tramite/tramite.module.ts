import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'

import { GobBoModule } from '@/core/external-services/gobbo/gobbo.module'
import { IopModule } from '@/core/external-services/iop/iop.module'
import { MensajeriaModule } from '@/core/external-services/mensajeria/mensajeria.module'
import { QRModule } from '@/core/external-services/qr-documentos-digitales/qr.module'
import { ReporteadorModule } from '@/core/external-services/reporteador/reporteador.module'
import { UsuarioModule } from '@/core/usuario/usuario.module'
import { EntidadModule } from '../entidad/entidad.module'
import { FlujoModule } from '../flujo/flujo.module'
import { CatalogoTramite } from './entity/catalogo-tramite.entity'
import { TramiteCertificacion } from './entity/tramite-certificacion.entity'
import { TramitePaso } from './entity/tramite-paso.entity'
import { Tramite } from './entity/tramite.entity'
import { CatalogoTramiteRepository } from './repository/catalogo-tramite.repository'
import { DecisionRepository } from './repository/decison.repository'
import { TramiteArchivoRepository } from './repository/tramite-archivo.repository'
import { TramiteCertificacionRepository } from './repository/tramite-certificacion.repository'
import { TramitePasoRepository } from './repository/tramite-paso.repository'
import { TramiteRepository } from './repository/tramite.repository'
import { CatalogoTramiteService } from './service/catalogo-tramite.service'
import { DecisionService } from './service/decision.service'
import { TramiteArchivoService } from './service/tramite-archivo.service'
import { TramiteCertificacionService } from './service/tramite-certificacion.service'
import { TramitePasoService } from './service/tramite-paso.service'
import { TramiteService } from './service/tramite.service'
import { ParametroModule } from '../parametro/parametro.module'
import { MapperService } from './service/mapper/mapper.service'
import { DataMapperFactory } from './service/mapper/data-mapper.factory'
import { PPEModule } from '@/core/external-services/ppe/ppe.module'
import { TransicionPagoService } from './service/transiciones/pago/transicion-pago.service'
import { TramitePpeService } from './service/transiciones/pago/tramite-ppe.service'
import { TramitePagoService } from './service/tramite-pago.service'
import { TramitePagoRepository } from './repository/tramite-pago.repository'
import { BitacoraTramiteService } from './service/bitacora-tramite.service'
import { TramiteProductoRepository } from './repository/tramite-producto.repository'
import { TramiteProductoService } from './service/tramite-producto.service'
import { BitacoraTramiteRepository } from './repository/bitacora-tramite.repository'
import { FirmadorModule } from '@/core/external-services/firmador/firmador.module'
import { TramitePublicoService } from './service/tramite-publico.service'
import { MinIOClient } from '@/core/external-services/minio-client/minio-client.module'
import { MensajeriaPasoStrategy } from './service/motor/strategy/mensajeria-motor.strategy'
import { TramiteMotorService1 } from './service/motor/tramite-motor.service'
import { MotorFactory } from './service/motor/strategy/motor.factory'
import { CertificacionPasoStrategy } from './service/motor/strategy/certificado-motor.strategy'
import { DecisionPasoStrategy } from './service/motor/strategy/decision-motor.strategy'
import { FormularioPasoStrategy } from './service/motor/strategy/formulario-motor.strategy'
import { IOPPasoStrategy } from './service/motor/strategy/iop-motor.strategy'
import { PagoPasoStrategy } from './service/motor/strategy/pago-motor.strategy'
import { InicioPasoStrategy } from './service/motor/strategy/inicio-motor.strategy'
import { FinPasoStrategy } from './service/motor/strategy/fin-motor.strategy'
import { FormularioMapper } from './service/mapper/strategies/formulario-mapper'
import { IopMapper } from './service/mapper/strategies/iop-mapper'
import { DecisionMapper } from './service/mapper/strategies/decision-mapper'
import { MensajeriaMapper } from './service/mapper/strategies/mensajeria-mapper'
import { CertificadoMapper } from './service/mapper/strategies/certificado-mapper'
import { PPEMapper } from './service/mapper/strategies/ppe-mapper'
import { TransicionFormularioService } from './service/transiciones/formulario/transicion-formulario.service'
import { TramiteFormularioService } from './service/transiciones/formulario/tramite-formulario.service'
import { AprobacionCDModule } from '@/core/external-services/aprobacionCD/aprobacionCD.module'
import { TramiteAprobacionRepository } from './repository/tramite-aprobacion.repository'
import { TramiteAprobacionService } from './service/tramite-aprobacion.service'
import { EventsModule } from '@/core/events/events.module'
import { UsuarioRolService } from '@/core/authorization/service/usuario-rol.service'
import { CatalogoCategoria } from './entity/catalogo-categoria.entity'
import { CatalogoCategoriaRepository } from './repository/catalogo-categoria.repository'
import { CatalogoCategoriaService } from './service/catalogo-categoria.service'
import { CatalogoTramiteCategoriaRepository } from './repository/catalogo-tramite-categoria.repository'
import { TramiteObservacionService } from './service/tramite-obsercacion.service'
import { TramiteObservacionRepository } from './repository/tramite-observacion.repository'
import { TramiteObservacion } from './entity/tramite-observacion.entity'
import { TramitePasoOperador } from './entity/tramite-paso-operador.entity'
import { TramitePasoOperadorService } from './service/tramite-paso-operador.service'
import { TramitePasoOperadorRepository } from './repository/tramite-paso-operador.repository'
import { TareaMapper } from './service/mapper/strategies/tarea-mapper'
import { TareaPasoStrategy } from './service/motor/strategy/tarea-motor.strategy'
import { TramiteSupervisoService } from './service/tramite-supervisor.service'
import { TramiteNotificacionRepository } from './repository/tramite-notificacion.repository'
import { TramiteNotificacionService } from './service/tramite-notificacion.service'
import { NotificacionService } from './notificacion/notificacion.service'
import { JwtNotificacionGuard } from './notificacion/guards/jwt-notificacion.guard'
import { JwtNotificacionStrategy } from './notificacion/guards/jwt-notificacion.strategy'
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { DerivadorPasoStrategy } from './service/motor/strategy/derivador-motor.strategy'
import { DerivadorMapper } from './service/mapper/strategies/derivador-mapper'
import { AsignacionAgenciaService } from './service/asignacion-agencia.service'
import { TramiteEntidadRepository } from './repository/tramite-entidad.repository'
import { MosparoModule } from '@/core/mosparo/mosparo.module'
import {
  CatalogoCategoriaController,
  CatalogoTramiteController,
  TramiteArchivoController,
  TramiteCertificacionController,
  TramiteController,
  TramiteNotificacionController,
  TramitePasoController,
  TramitePublicoController,
} from './controller'
import { TransicionCertificadoService } from './service/transiciones/certificado/transicion-certificado.service'
import { TramiteCertificadoService } from './service/transiciones/certificado/tramite-certificado.service'
import { IOPCifradoPasoStrategy } from './service/motor/strategy/iop-cifrado-motor.strategy'
import { IopCifradoMapper } from './service/mapper/strategies/iop-cifrado-mapper'

@Module({
  controllers: [
    TramiteCertificacionController,
    CatalogoTramiteController,
    TramiteController,
    TramitePublicoController,
    TramitePasoController,
    CatalogoCategoriaController,
    TramiteNotificacionController,
    TramiteArchivoController,
  ],
  providers: [
    BitacoraTramiteRepository,
    CatalogoTramiteRepository,
    DecisionRepository,
    TramiteArchivoRepository,
    TramiteCertificacionRepository,
    TramitePagoRepository,
    TramitePasoRepository,
    TramiteProductoRepository,
    TramiteRepository,
    TramiteAprobacionRepository,
    TramiteAprobacionService,
    CatalogoCategoriaRepository,
    CatalogoTramiteCategoriaRepository,
    TramiteNotificacionRepository,

    MapperService,
    BitacoraTramiteService,
    CatalogoTramiteService,
    DecisionService,
    TramiteArchivoService,
    TramiteCertificacionService,
    TramitePagoService,
    TramitePasoService,
    TramiteProductoService,
    TramitePublicoService,
    TramiteService,
    CatalogoCategoriaService,
    FormularioMapper,
    IopMapper,
    IopCifradoMapper,
    DecisionMapper,
    MensajeriaMapper,
    CertificadoMapper,
    DerivadorMapper,
    UsuarioRolService,
    PPEMapper,
    TareaMapper,
    TareaPasoStrategy,
    DataMapperFactory,
    TramitePpeService,
    TransicionPagoService,
    TransicionFormularioService,
    TramiteFormularioService,
    TransicionCertificadoService,
    TramiteCertificadoService,
    MensajeriaPasoStrategy,
    CertificacionPasoStrategy,
    DecisionPasoStrategy,
    FormularioPasoStrategy,
    DerivadorPasoStrategy,
    IOPPasoStrategy,
    IOPCifradoPasoStrategy,
    PagoPasoStrategy,
    InicioPasoStrategy,
    FinPasoStrategy,
    TramiteMotorService1,
    MotorFactory,
    TramiteObservacionService,
    TramiteObservacionRepository,
    TramitePasoService,
    TramitePasoRepository,
    TramitePasoOperadorService,
    TramitePasoOperadorRepository,
    TramiteSupervisoService,
    TramiteEntidadRepository,
    AsignacionAgenciaService,
    TramiteNotificacionService,
    NotificacionService,
    JwtNotificacionGuard,
    JwtNotificacionStrategy,
  ],
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
      }),
    }),
    TypeOrmModule.forFeature([
      TramiteCertificacion,
      CatalogoTramite,
      CatalogoCategoria,
      TramitePaso,
      Tramite,
      TramiteObservacion,
      TramitePasoOperador,
    ]),
    ReporteadorModule,
    MensajeriaModule,
    EntidadModule,
    ConfigModule,
    FlujoModule,
    GobBoModule,
    IopModule,
    UsuarioModule,
    QRModule,
    ParametroModule,
    PPEModule,
    FirmadorModule,
    MinIOClient,
    AprobacionCDModule,
    EventsModule,
    MosparoModule,
  ],
  exports: [
    TramiteService,
    TramitePasoService,
    TramiteRepository,
    TramiteCertificacionRepository,
  ],
})
export class TramiteModule {}
