import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { IopModule } from '@/core/external-services/iop/iop.module'
import { SegipModule } from '@/core/external-services/iop/segip/segip.module'
import { MinIOClient } from '@/core/external-services/minio-client/minio-client.module'
import { QRModule } from '@/core/external-services/qr-documentos-digitales/qr.module'
import { VaultModule } from '@/core/external-services/vault/vault.module'
import { AuthorizationModule } from '../../core/authorization/authorization.module'
import { GobBoModule } from '../../core/external-services/gobbo/gobbo.module'
import { UsuarioModule } from '../../core/usuario/usuario.module'
import { ArchivoService } from './service/archivo.service'
import { CatalogoEntidadService } from './service/catalogo-entidad.service'
import { CredencialService } from './service/credencial.service'
import { EntidadArbolService } from './service/entidad-arbol.service'
import { EntidadService } from './service/entidad.service'
import { EvaluadorExpresionService } from './service/evaluador-expresion.service'
import { PeticionService } from './service/peticion.service'
import { UrlValidacionService } from './service/url-validacion.service'
import { FirmadorModule } from '@/core/external-services/firmador/firmador.module'
import { FormularioService } from './service/formulario.service'
import { ValidarFormularioService } from './service/validar-formulario.service'
import { CertificadoEstructuraService } from './service/certificado-estructura.service'
import { CampoService } from './service/campo.service'
import { FormPeticionService } from './service/form-peticion.service'
import { MaterialIconService } from './service/material-icon.service'
import { ObjetoService } from './service/objeto.service'
import {
  ArchivoRepository,
  CampoRepository,
  CatalogoEntidadRepository,
  CierreRepository,
  CredencialRepository,
  EntidadRepository,
  FormularioRepository,
  ObjetoRespository,
  PeticionRepository,
} from './repository'
import { TramiteArchivoRepository } from '../tramite/repository/tramite-archivo.repository'
import { ReporteadorModule } from '@/core/external-services/reporteador/reporteador.module'
import { FormularioVisitor } from './service/validacion/visitor/formulario.visitor'
import { ParametroModule } from '../parametro/parametro.module'
import {
  ArchivoController,
  CatalogoEntidadController,
  CredencialController,
  EntidadController,
  FormPeticionController,
  FormularioController,
  PeticionController,
} from './controller'
import {
  Archivo,
  CatalogoEntidad,
  Credencial,
  Entidad,
  Peticion,
} from './entity'
import { CifradorHibridoService } from './service/cifrador-hibrido.service'
import { TestLlaveCommand } from './command/generate-llaves.command'

@Module({
  controllers: [
    CatalogoEntidadController,
    CredencialController,
    PeticionController,
    EntidadController,
    ArchivoController,
    FormularioController,
    FormPeticionController,
  ],
  providers: [
    TestLlaveCommand,
    ArchivoRepository,
    CatalogoEntidadRepository,
    CierreRepository,
    CredencialRepository,
    EntidadRepository,
    PeticionRepository,

    ArchivoService,
    CatalogoEntidadService,
    CredencialService,
    EntidadArbolService,
    EntidadService,
    EvaluadorExpresionService,
    PeticionService,
    UrlValidacionService,
    CifradorHibridoService,

    CampoRepository,
    FormularioRepository,
    ObjetoRespository,
    PeticionRepository,

    CampoService,
    CertificadoEstructuraService,
    FormPeticionService,
    FormularioService,
    MaterialIconService,
    ObjetoService,
    ValidarFormularioService,
    TramiteArchivoRepository,

    FormularioVisitor,
  ],
  exports: [
    EntidadRepository,
    CierreRepository,
    EntidadService,
    PeticionService,
    ArchivoService,
    CredencialService,
    EvaluadorExpresionService,
    CredencialRepository,
    FormularioService,
    ValidarFormularioService,
    PeticionRepository,
    FormularioRepository,
    CertificadoEstructuraService,
    EntidadArbolService,
    FormPeticionService,
  ],
  imports: [
    TypeOrmModule.forFeature([
      CatalogoEntidad,
      Credencial,
      Peticion,
      Entidad,
      Archivo,
    ]),
    AuthorizationModule,
    UsuarioModule,
    ConfigModule,
    GobBoModule,
    VaultModule,
    MinIOClient,
    HttpModule,
    SegipModule,
    IopModule,
    QRModule,
    FirmadorModule,
    ReporteadorModule,
    ParametroModule,
  ],
})
export class EntidadModule {}
