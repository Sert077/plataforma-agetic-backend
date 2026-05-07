import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Module } from '@nestjs/common'

import { CierreRepository } from '@/application/entidad/repository'
import { AuthorizationController } from './controller/authorization.controller'
import { UsuarioRepository } from '../usuario/repository/usuario.repository'
import { UsuarioRolRepository } from './repository/usuario-rol.repository'
import { AuthorizationService } from './controller/authorization.service'
import { ModuloRepository } from './repository/modulo.repository'
import { RolController } from './controller/rol.controller'
import { RolRepository } from './repository/rol.repository'
import { Usuario } from '../usuario/entity/usuario.entity'
import { ModuloService } from './service/modulo.service'
import { UsuarioRol } from './entity/usuario-rol.entity'
import { RolService } from './service/rol.service'
import { Modulo } from './entity/modulo.entity'
import { Rol } from './entity/rol.entity'
@Module({
  imports: [
    TypeOrmModule.forFeature([UsuarioRol, Rol, Modulo, Usuario]),
    ConfigModule,
  ],
  exports: [AuthorizationService, RolService],
  controllers: [AuthorizationController, RolController],
  providers: [
    AuthorizationService,
    ModuloService,
    ConfigService,
    RolService,
    UsuarioRolRepository,
    UsuarioRepository,
    ModuloRepository,
    CierreRepository,
    RolRepository,
  ],
})
export class AuthorizationModule {}
