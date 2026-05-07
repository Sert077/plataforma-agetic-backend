import { Module } from '@nestjs/common'
import { FlujoService } from './service/flujo.service'
import { NodoService } from './service/nodo.service'
import { ConexionService } from './service/conexion.service'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EntidadModule } from '../entidad/entidad.module'
import { GrafoService } from './service/grafo.service'
import { UsuarioModule } from '@/core/usuario/usuario.module'
import { AsignacionPermisoService } from './service/asignacion-permiso.service'
import { TramiteRepository } from '../tramite/repository/tramite.repository'
import { UsuarioAsignadoService } from './service/usuario-asignado.service'
import { NodoFormularioStrategy } from './strategy/nodo-formulario.strategy'
import { NodoInicioStrategy } from './strategy/nodo-inicio-strategy'
import { NodoFinStrategy } from './strategy/nodo-fin-strategy'
import { NodoCertificadoStrategy } from './strategy/nodo-certificado.strategy'
import { NodoIopStrategy } from './strategy/nodo-iop.strategy'
import { NodoCondicionStrategy } from './strategy/nodo-condicion.strategy'
import { NodoPpeStrategy } from './strategy/nodo-ppe.strategy'
import { ParametroModule } from '../parametro/parametro.module'
import { NodoMensajeriaStrategy } from './strategy/nodo-mensajeria.strategy'
import { QRModule } from '@/core/external-services/qr-documentos-digitales/qr.module'
import { ReporteadorModule } from '@/core/external-services/reporteador/reporteador.module'
import { ValidacionFlujoService } from './validation/validacion-flujo.service'
import { SalidaVisitor } from './validation/visitor/salida.visitor'
import { MapeoVisitor } from './validation/visitor/mapeo.visitor'
import { MainVisitor } from './validation/visitor/main.visitor'
import { ConfiguracionVisitor } from './validation/visitor/configuracion.visitor'
import { BuclesVisitor } from './validation/visitor/bucles.visitor'
import { TransferenciaService } from './service/transferencia/transferencia.service'
import { NodoTransferenciaFactory } from './service/transferencia/nodo-transferencia.factory'
import { FormularioTransferencia } from './service/transferencia/nodos/formulario-transferencia'
import { IopTransferencia } from './service/transferencia/nodos/iop-transferencia'
import { PpeTransferencia } from './service/transferencia/nodos/ppe-transferencia'
import { CertificadoTransferencia } from './service/transferencia/nodos/certificado-transferencia'
import { NodoTareaStrategy } from './strategy/nodo-tarea.strategy'
import { DecisionTransferencia } from './service/transferencia/nodos/decision-transferencia'
import { NodoDerivadorStrategy } from './strategy/nodo-derivador.strategy'
import {
  AsignacionPermisoRepository,
  ConexionRepository,
  FlujoRepository,
  NodoRepository,
  UsuarioAsignadoRepository,
} from './repository'
import {
  AsignacionPermiso,
  Conexion,
  Flujo,
  Nodo,
  UsuarioAsignado,
} from './entity'
import {
  ConexionController,
  FlujoController,
  NodoController,
} from './controller'
import { PlantillaService } from './service/plantilla.service'
import { PlantillaRepository } from './repository/plantilla.repository'
import { PlantillaController } from './controller/plantilla.controller'
import { NodoIopCifradoStrategy } from './strategy/nodo-iop-cifrado.strategy'
import { IopCifradoTransferencia } from './service/transferencia/nodos/iop-cifrado-transferencia'
import { DerivadorTransferencia } from './service/transferencia/nodos/derivador-transferencia'

@Module({
  controllers: [
    FlujoController,
    NodoController,
    ConexionController,
    PlantillaController,
  ],
  providers: [
    AsignacionPermisoRepository,
    ConexionRepository,
    FlujoRepository,
    NodoRepository,
    UsuarioAsignadoRepository,
    PlantillaRepository,

    AsignacionPermisoService,
    ConexionService,
    FlujoService,
    GrafoService,
    NodoService,
    UsuarioAsignadoService,
    PlantillaService,

    NodoInicioStrategy,
    NodoFinStrategy,
    NodoFormularioStrategy,
    NodoCertificadoStrategy,
    NodoCondicionStrategy,
    NodoIopStrategy,
    NodoPpeStrategy,
    NodoMensajeriaStrategy,
    NodoTareaStrategy,
    NodoDerivadorStrategy,
    NodoIopCifradoStrategy,

    TramiteRepository,

    ValidacionFlujoService,
    SalidaVisitor,
    MapeoVisitor,
    MainVisitor,
    ConfiguracionVisitor,
    BuclesVisitor,

    TransferenciaService,
    NodoTransferenciaFactory,
    FormularioTransferencia,
    CertificadoTransferencia,
    IopTransferencia,
    IopCifradoTransferencia,
    PpeTransferencia,
    DecisionTransferencia,
    DerivadorTransferencia,
  ],
  imports: [
    TypeOrmModule.forFeature([
      Conexion,
      Flujo,
      Nodo,
      AsignacionPermiso,
      UsuarioAsignado,
    ]),
    EntidadModule,
    UsuarioModule,
    ParametroModule,
    QRModule,
    ReporteadorModule,
  ],
  exports: [
    FlujoService,
    FlujoRepository,
    NodoService,
    NodoRepository,
    ConexionService,
    ConexionRepository,
    AsignacionPermisoService,
    AsignacionPermisoRepository,
    GrafoService,
  ],
})
export class FlujoModule {}
