import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { UsuarioService } from './service/usuario.service'
import { UsuarioController } from './controller/usuario.controller'
import { MensajeriaModule } from '../external-services/mensajeria/mensajeria.module'
import { ConfigModule } from '@nestjs/config'
import { AuthorizationModule } from '../authorization/authorization.module'
import { IopModule } from '../external-services/iop/iop.module'
import { RolRepository } from '../authorization/repository/rol.repository'
import { UsuarioRepository } from './repository/usuario.repository'
import { PersonaRepository } from './repository/persona.repository'
import { UsuarioRolRepository } from '../authorization/repository/usuario-rol.repository'
import { GrupoUsuarioRepository } from './repository/grupo-usuario.repository'
import { GrupoUsuarioService } from './service/grupo-usuario.service'
import { EntidadArbolService } from '@/application/entidad/service/entidad-arbol.service'
import { GrupoRepository } from './repository/grupo.repository'
import { GrupoController } from './controller/grupo.controller'
import { GrupoService } from './service/grupo.service'
import { GrupoUsuario } from './entity/grupo-usuario.entity'
import { Usuario } from './entity/usuario.entity'
import { Persona } from './entity/persona.entity'
import { UsuarioRol } from '../authorization/entity/usuario-rol.entity'
import { Grupo } from './entity/grupo.entity'
import { Rol } from '../authorization/entity/rol.entity'
import { PersonaService } from './service/persona.service'
import {
  CierreRepository,
  EntidadRepository,
} from '@/application/entidad/repository'

@Module({
  providers: [
    GrupoUsuarioRepository,
    UsuarioRolRepository,
    GrupoUsuarioService,
    EntidadArbolService,
    UsuarioRepository,
    PersonaRepository,
    EntidadRepository,
    CierreRepository,
    GrupoRepository,
    PersonaService,
    UsuarioService,
    RolRepository,
    GrupoService,
  ],
  exports: [
    UsuarioService,
    RolRepository,
    UsuarioRepository,
    UsuarioRolRepository,
    GrupoRepository,
    GrupoUsuarioService,
    GrupoUsuarioRepository,
    GrupoService,
  ],
  imports: [
    TypeOrmModule.forFeature([
      GrupoUsuario,
      UsuarioRol,
      Persona,
      Usuario,
      Grupo,
      Rol,
    ]),
    AuthorizationModule,
    MensajeriaModule,
    ConfigModule,
    IopModule,
  ],
  controllers: [UsuarioController, GrupoController],
})
export class UsuarioModule {}
