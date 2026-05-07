import { BaseService } from '@/common/base'
import { Inject, Injectable, NotFoundException } from '@nestjs/common'

import { EntityManager } from 'typeorm'
import { Messages } from '../../../common/constants/response-messages'
import { UsuarioRolRepository } from '../repository/usuario-rol.repository'
import { RolEnum } from '../rol.enum'

@Injectable()
export class UsuarioRolService extends BaseService {
  constructor(
    @Inject(UsuarioRolRepository)
    private usuarioRolRepositorio: UsuarioRolRepository
  ) {
    super()
  }

  async obtenerPorIdUsuarioYRol(
    idUsuario: string,
    rol: RolEnum,
    transaccion?: EntityManager
  ) {
    const usuarioRol = await this.usuarioRolRepositorio.obtenerPorIdUsuarioYrol(
      idUsuario,
      rol,
      transaccion
    )

    if (!usuarioRol) {
      throw new NotFoundException(Messages.NOT_FOUND_USER_ROLE)
    }

    return usuarioRol
  }
}
