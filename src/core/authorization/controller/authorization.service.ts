import { BaseService } from '@/common/base'
import { Injectable } from '@nestjs/common'
import { AuthZManagementService } from 'nest-authz'
import { ModuloService } from '../service/modulo.service'

@Injectable()
export class AuthorizationService extends BaseService {
  constructor(
    private readonly authZManagerService: AuthZManagementService,
    private readonly moduloService: ModuloService
  ) {
    super()
  }

  async obtenerRoles() {
    return await this.authZManagerService.getFilteredPolicy(3, 'frontend')
  }

  async obtenerPermisosPorRol(rol: string) {
    const politicas = await this.authZManagerService.getFilteredPolicy(
      3,
      'frontend'
    )
    const modulos = await this.moduloService.listarTodo()
    const politicasRol = politicas.filter((politica) => politica[0] === rol)
    return modulos
      .map((modulo) => ({
        ...modulo,
        subModulo: modulo.subModulo.filter((subModulo) =>
          politicasRol.some((politica) => politica[1] === subModulo.url)
        ),
      }))
      .filter((modulo) => modulo.subModulo.length > 0)
  }
}
