import { BaseService } from '@/common/base'
import { Inject, Injectable } from '@nestjs/common'
import { UsuarioAsignadoRepository } from '../repository'
import { EntityManager } from 'typeorm'
import { UsuarioAsignadoEstado } from '../constant'

@Injectable()
export class UsuarioAsignadoService extends BaseService {
  constructor(
    @Inject(UsuarioAsignadoRepository)
    private usuarioAsignadoRepository: UsuarioAsignadoRepository
  ) {
    super()
  }

  async crear(
    idAsignacionPermiso: string,
    idsUsuarios: string[],
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const usuariosAsignados =
      await this.usuarioAsignadoRepository.obtenerPorIdAsignacionPermiso(
        idAsignacionPermiso,
        transaccion
      )

    const { activar, inactivar, nuevos } = this.verificarUsuarioAsignado(
      usuariosAsignados,
      idsUsuarios
    )
    // 3.1. Inactivar usuarios
    if (inactivar.length > 0) {
      await this.usuarioAsignadoRepository.inactivar(
        idAsignacionPermiso,
        inactivar,
        usuarioAuditoria,
        transaccion
      )
    }

    // 3.2. Activar usuarios
    if (activar.length > 0) {
      await this.usuarioAsignadoRepository.activar(
        idAsignacionPermiso,
        activar,
        usuarioAuditoria,
        transaccion
      )
    }

    const ordenMax = await this.usuarioAsignadoRepository.obtenerOrdenMax(
      idAsignacionPermiso,
      transaccion
    )
    // 3.3. Crear nuevas relaciones para los usuarios nuevos
    if (nuevos.length > 0) {
      await Promise.all(
        nuevos.map(async (nuevo) => {
          await this.usuarioAsignadoRepository.crear(
            {
              idAsignacionPermiso: idAsignacionPermiso,
              idUsuario: nuevo,
              orden: ordenMax + 1,
            },
            usuarioAuditoria,
            transaccion
          )
        })
      )
    }

    return {
      activar,
      inactivar,
      nuevos,
    }
  }

  verificarUsuarioAsignado(
    usuariosAsignados: Array<{
      idUsuario: string
      estado: string
    }>,
    idsUsuarios: Array<string>
  ) {
    const usuariosExistentes = usuariosAsignados.map(
      (relacion) => relacion.idUsuario
    )

    // 2.1. Usuarios a inactivar (existen en las relaciones pero no en el array de `idsUsuarios`)
    const inactivar = usuariosAsignados
      .filter(
        (relacion) =>
          relacion.estado === UsuarioAsignadoEstado.ACTIV0 &&
          !idsUsuarios.includes(relacion.idUsuario)
      )
      .map((relacion) => relacion.idUsuario)

    // 2.2. Usuarios a activar (están inactivos pero presentes en el array `idsUsuarios`)
    const activar = usuariosAsignados
      .filter(
        (relacion) =>
          relacion.estado === UsuarioAsignadoEstado.INACTIV0 &&
          idsUsuarios.includes(relacion.idUsuario)
      )
      .map((relacion) => relacion.idUsuario)

    // 2.3. Usuarios nuevos (no están en las relaciones existentes)
    const nuevos = idsUsuarios.filter(
      (idUsuario) => !usuariosExistentes.includes(idUsuario)
    )

    return {
      inactivar,
      activar,
      nuevos,
    }
  }
}
